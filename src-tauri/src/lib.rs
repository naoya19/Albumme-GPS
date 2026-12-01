//! Thin Tauri layer: every command locks the store, applies one change from
//! `albumme-core`, saves, and returns a fresh snapshot for the UI to render.
use albumme_core::{Data, Error, Photo, Snapshot, Store, TRUSTED_KEYS};
use std::{fs, path::{Path, PathBuf}, sync::{atomic::{AtomicI64, Ordering}, Mutex}};
use tauri::{Manager, State};

const TRASH_DAYS: i64 = 30;
const PROMPTPAY: &str = "0990043515";

struct App {
    store: Mutex<Store>,
    dir: PathBuf,
    /// Premium expiry in ms (0 = free plan). Only a verified signed license can set it.
    premium_until: AtomicI64,
    /// Latest time ever seen (persisted), so setting the phone clock back cannot revive an expired license.
    clock_mark: AtomicI64,
    clock_saved: AtomicI64,
    keys: Vec<[u8; 32]>,
}

fn now_ms() -> i64 {
    chrono::Utc::now().timestamp_millis()
}

/// Phone time, but never earlier than the latest time seen before.
// shortcut: wiping app data resets the mark (and the license with it), and a clock that was already
// wrong when Premium was bought still counts; upgrade to a server-signed time if abuse shows up.
fn trusted_now(app: &App) -> i64 {
    let now = now_ms();
    let mark = app.clock_mark.fetch_max(now, Ordering::Relaxed).max(now);
    if mark - app.clock_saved.load(Ordering::Relaxed) > 60_000 {
        app.clock_saved.store(mark, Ordering::Relaxed);
        let _ = fs::write(app.dir.join("clock.txt"), mark.to_string());
    }
    mark
}

fn is_premium(app: &App) -> bool {
    app.premium_until.load(Ordering::Relaxed) > trusted_now(app)
}

fn now() -> String {
    chrono::Utc::now().to_rfc3339_opts(chrono::SecondsFormat::Millis, true)
}

/// Only files inside the app's own storage are ever deleted, so a photo record
/// that points at someone's original file can never cause that file to vanish.
fn remove_files(photos: &[Photo], dir: &Path) {
    for p in photos {
        let path = Path::new(&p.path);
        if path.starts_with(dir) {
            let _ = fs::remove_file(path);
        }
    }
}

fn edit<T>(app: &State<App>, f: impl FnOnce(&mut Data) -> Result<T, Error>) -> Result<(T, Snapshot), String> {
    let mut store = app.store.lock().map_err(|e| e.to_string())?;
    let out = f(&mut store.data).map_err(|e| e.to_string())?;
    store.save().map_err(|e| e.to_string())?;
    Ok((out, snap(app, &store.data)))
}

/// Snapshot plus the albums a lapsed free plan has locked (none with Premium).
fn snap(app: &App, d: &Data) -> Snapshot {
    let mut s = d.snapshot();
    if !is_premium(app) {
        s.locked = d.locked_albums();
    }
    s
}

#[tauri::command]
fn load(app: State<App>) -> Result<Snapshot, String> {
    Ok(snap(&app, &app.store.lock().map_err(|e| e.to_string())?.data))
}

/// Re-checks the saved license on this device; returns its expiry in ms (0 = none/invalid/expired).
#[tauri::command]
fn license_status(app: State<App>, device: String) -> Result<i64, String> {
    let until = fs::read_to_string(app.dir.join("license.txt"))
        .ok()
        .and_then(|t| albumme_core::verify(&t, &device, trusted_now(&app), &app.keys).ok())
        .unwrap_or(0);
    app.premium_until.store(until, Ordering::Relaxed);
    Ok(until)
}

/// Raises the saved "latest time seen" to the server's clock, so a phone clock set back is caught.
#[tauri::command]
fn sync_clock(app: State<App>, server_ms: i64) -> Result<(), String> {
    app.clock_mark.fetch_max(server_ms, Ordering::Relaxed);
    trusted_now(&app);
    Ok(())
}

/// Forgets the saved license (the server says it was moved to another device).
#[tauri::command]
fn clear_license(app: State<App>) -> Result<(), String> {
    let _ = fs::remove_file(app.dir.join("license.txt"));
    app.premium_until.store(0, Ordering::Relaxed);
    Ok(())
}

/// The saved activation code, so the customer can keep a copy (empty if none).
#[tauri::command]
fn saved_license(app: State<App>) -> Result<String, String> {
    Ok(fs::read_to_string(app.dir.join("license.txt")).unwrap_or_default())
}

/// Unlocks Premium with a code issued for this device after payment.
#[tauri::command]
fn activate(app: State<App>, code: String, device: String) -> Result<i64, String> {
    let until = albumme_core::verify(&code, &device, trusted_now(&app), &app.keys).map_err(|e| e.to_string())?;
    let clean: String = code.split_whitespace().collect();
    fs::write(app.dir.join("license.txt"), clean).map_err(|e| e.to_string())?;
    app.premium_until.store(until, Ordering::Relaxed);
    Ok(until)
}

/// PromptPay QR (SVG) for a plan, with the price baked in: returns (svg, baht).
#[tauri::command]
fn payment_qr(plan: String) -> Result<(String, u32), String> {
    let p = albumme_core::plan(&plan).ok_or("ไม่พบแผนนี้")?;
    let payload = albumme_core::promptpay_payload(PROMPTPAY, p.baht).map_err(|e| e.to_string())?;
    Ok((albumme_core::qr_svg(&payload).map_err(|e| e.to_string())?, p.baht))
}

#[tauri::command]
fn create_album(app: State<App>, name: String, parent_id: Option<String>) -> Result<Snapshot, String> {
    edit(&app, |d| {
        if !is_premium(&app) {
            d.check_free_album(parent_id.as_deref())?;
        }
        d.create_album(&name, parent_id.as_deref(), &now())
    })
    .map(|(_, s)| s)
}

#[tauri::command]
fn rename_album(app: State<App>, id: String, name: String) -> Result<Snapshot, String> {
    edit(&app, |d| d.rename_album(&id, &name)).map(|(_, s)| s)
}

#[tauri::command]
fn delete_album(app: State<App>, id: String) -> Result<Snapshot, String> {
    let (gone, snap) = edit(&app, |d| Ok(d.delete_album(&id)))?;
    remove_files(&gone, &app.dir);
    Ok(snap)
}

/// Called by the native layer (camera / gallery) once the image sits in app storage.
#[tauri::command]
fn add_photo(app: State<App>, album_id: String, path: String, lat: Option<f64>, lng: Option<f64>) -> Result<Snapshot, String> {
    edit(&app, |d| {
        if !is_premium(&app) {
            d.check_free_photo(&album_id)?;
        }
        d.add_photo(&album_id, &path, lat, lng, &now())
    })
    .map(|(_, s)| s)
}

/// Native camera / gallery hand over a temp file. It is moved into `<app dir>/photos/`
/// (so the 30-day purge and delete only ever touch our own copy) and then recorded.
#[tauri::command]
fn import_photo(app: State<App>, album_id: String, src: String, lat: Option<f64>, lng: Option<f64>, address: Option<String>) -> Result<Snapshot, String> {
    let src = PathBuf::from(src);
    let photos = app.dir.join("photos");
    fs::create_dir_all(&photos).map_err(|e| e.to_string())?;
    let ext = src.extension().and_then(|e| e.to_str()).unwrap_or("jpg");
    // keep the temp file's (unique) name: Kotlin maps it to the gallery copy so a delete here removes that copy too
    let stem = src.file_stem().and_then(|s| s.to_str()).unwrap_or("photo").to_string();
    let mut dest = photos.join(format!("{stem}.{ext}"));
    let mut n = 1;
    while dest.exists() {
        dest = photos.join(format!("{stem}-{n}.{ext}"));
        n += 1;
    }
    fs::copy(&src, &dest).map_err(|e| e.to_string())?;
    let dest_str = dest.to_string_lossy().to_string();
    let res = edit(&app, |d| {
        if !is_premium(&app) {
            d.check_free_photo(&album_id)?;
        }
        let p = d.add_photo(&album_id, &dest_str, lat, lng, &now())?;
        if let Some(ph) = d.photos.iter_mut().find(|x| x.id == p.id) {
            ph.address = address.filter(|a| !a.trim().is_empty());
        }
        Ok(())
    });
    match res {
        Ok((_, snap)) => {
            let _ = fs::remove_file(&src); // temp file from the native layer, now copied
            Ok(snap)
        }
        Err(e) => {
            let _ = fs::remove_file(&dest); // album vanished etc.: keep src, drop the copy
            Err(e)
        }
    }
}

#[tauri::command]
fn set_comment(app: State<App>, id: String, comment: String) -> Result<Snapshot, String> {
    edit(&app, |d| { d.set_comment(&id, &comment); Ok(()) }).map(|(_, s)| s)
}

#[tauri::command]
fn trash(app: State<App>, ids: Vec<String>) -> Result<Snapshot, String> {
    edit(&app, |d| { d.trash(&ids, &now()); Ok(()) }).map(|(_, s)| s)
}

#[tauri::command]
fn restore(app: State<App>, ids: Vec<String>) -> Result<Snapshot, String> {
    edit(&app, |d| { d.restore(&ids); Ok(()) }).map(|(_, s)| s)
}

#[tauri::command]
fn delete_forever(app: State<App>, ids: Vec<String>) -> Result<Snapshot, String> {
    let (gone, snap) = edit(&app, |d| Ok(d.delete_forever(&ids)))?;
    remove_files(&gone, &app.dir);
    Ok(snap)
}

#[tauri::command]
fn empty_trash(app: State<App>) -> Result<Snapshot, String> {
    let (gone, snap) = edit(&app, |d| {
        let ids: Vec<String> = d.trashed().iter().map(|p| p.id.clone()).collect();
        Ok(d.delete_forever(&ids))
    })?;
    remove_files(&gone, &app.dir);
    Ok(snap)
}

#[tauri::command]
fn move_photos(app: State<App>, ids: Vec<String>, target: String) -> Result<Snapshot, String> {
    edit(&app, |d| {
        if !is_premium(&app) {
            d.check_free_move(&ids, &target)?;
        }
        d.move_photos(&ids, &target)
    }).map(|(_, s)| s)
}

/// Writes the backup manifest (old Albummy format, `data.json` content) next to the app data and
/// returns its path and photo count; the Android side then copies the images and the manifest to the
/// folder the customer picks.
#[tauri::command]
fn backup_manifest(app: State<App>) -> Result<(String, usize), String> {
    let store = app.store.lock().map_err(|e| e.to_string())?;
    let photos: Vec<serde_json::Value> = store.data.photos.iter().map(|p| {
        let mut v = serde_json::to_value(p).unwrap_or_default();
        let ext = Path::new(&p.path).extension().and_then(|e| e.to_str()).unwrap_or("jpg").to_lowercase();
        v["backupExt"] = ext.into();
        v["hasFile"] = Path::new(&p.path).is_file().into();
        v
    }).collect();
    let out = serde_json::json!({
        "format": "albummy-backup-v1", "exportedAt": now(), "albums": store.data.albums, "photos": photos,
    });
    let path = app.dir.join("backup-manifest.json");
    fs::write(&path, serde_json::to_vec(&out).map_err(|e| e.to_string())?).map_err(|e| e.to_string())?;
    Ok((path.to_string_lossy().to_string(), photos.len()))
}

/// The image of a backup record: `<id>.<ext>` first, then any file named `<id>.*`, then the file name the record had.
fn find_image(dir: &Path, id: &str, ext: &str, old_path: &str) -> Option<PathBuf> {
    let direct = dir.join(format!("{id}.{ext}"));
    if direct.is_file() {
        return Some(direct);
    }
    let by_stem = fs::read_dir(dir).ok()?.flatten().map(|e| e.path())
        .find(|p| p.is_file() && p.file_stem().and_then(|s| s.to_str()) == Some(id));
    by_stem.or_else(|| {
        let p = dir.join(Path::new(old_path).file_name()?);
        p.is_file().then_some(p)
    })
}

/// Restores from a backup folder (`data.json` + `<id>.<ext>` images, as written by Albummy or this app).
/// Only adds what is missing, never overwrites. Premium only. Returns (snapshot, report, photos without a file, photos in the backup, files found in the folder).
#[tauri::command]
fn restore_backup(app: State<App>, dir: String) -> Result<(Snapshot, albumme_core::MergeReport, usize, usize, usize), String> {
    if !is_premium(&app) {
        return Err(Error::LimitRestore.to_string());
    }
    let dir = PathBuf::from(dir);
    let backup = albumme_core::parse_backup(&fs::read_to_string(dir.join("data.json")).map_err(|_| Error::BadBackup.to_string())?)
        .map_err(|e| e.to_string())?;
    let have: std::collections::HashSet<String> =
        app.store.lock().map_err(|e| e.to_string())?.data.photos.iter().map(|p| p.id.clone()).collect();
    let photos_dir = app.dir.join("photos");
    fs::create_dir_all(&photos_dir).map_err(|e| e.to_string())?;
    let (mut photos, mut no_file) = (vec![], 0);
    let in_backup = backup.photos.len();
    let files_found = fs::read_dir(&dir).map(|d| d.flatten().filter(|e| e.path().is_file()).count().saturating_sub(1)).unwrap_or(0);
    for bp in backup.photos {
        if have.contains(&bp.photo.id) {
            photos.push(bp.photo); // merge counts it as already there
            continue;
        }
        let ext = bp.backup_ext.as_deref().unwrap_or("jpg");
        let Some(src) = find_image(&dir, &bp.photo.id, ext, &bp.photo.path) else {
            no_file += 1;
            continue;
        };
        let dest = photos_dir.join(format!("restored-{}.{ext}", bp.photo.id));
        fs::copy(&src, &dest).map_err(|e| e.to_string())?;
        let mut p = bp.photo;
        p.path = dest.to_string_lossy().to_string();
        photos.push(p);
    }
    let (report, snap) = edit(&app, |d| Ok(d.merge(backup.albums, photos)))?;
    let _ = fs::remove_dir_all(&dir);
    Ok((snap, report, no_file, in_backup, files_found))
}

/// Opens the database in `dir` and removes photos that sat in the trash too long.
fn open_app(dir: PathBuf) -> Result<App, Error> {
    open_app_with(dir, TRUSTED_KEYS.to_vec())
}

fn open_app_with(dir: PathBuf, keys: Vec<[u8; 32]>) -> Result<App, Error> {
    fs::create_dir_all(&dir)?;
    let mut store = Store::open(dir.join("data.json"))?;
    let expired = store.data.purge_expired(TRASH_DAYS, chrono::Utc::now());
    if !expired.is_empty() {
        store.save()?;
        remove_files(&expired, &dir);
    }
    let mark = fs::read_to_string(dir.join("clock.txt")).ok().and_then(|t| t.trim().parse().ok()).unwrap_or(0);
    Ok(App { store: Mutex::new(store), dir, premium_until: AtomicI64::new(0), keys,
        clock_mark: AtomicI64::new(mark), clock_saved: AtomicI64::new(mark) })
}

fn with_commands<R: tauri::Runtime>(b: tauri::Builder<R>) -> tauri::Builder<R> {
    b.invoke_handler(tauri::generate_handler![
        load, license_status, saved_license, sync_clock, clear_license, activate, payment_qr, create_album, rename_album, delete_album, add_photo, import_photo, set_comment,
        trash, restore, delete_forever, empty_trash, move_photos, backup_manifest, restore_backup
    ])
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    with_commands(tauri::Builder::default())
        .setup(|app| {
            app.manage(open_app(app.path().app_data_dir()?)?);
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running Albumme GPS");
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::{json, Value};
    use tauri::test::{get_ipc_response, mock_builder, mock_context, noop_assets, INVOKE_KEY};

    /// Calls a command exactly like the web UI does (JSON args, camelCase names).
    fn call(w: &tauri::WebviewWindow<tauri::test::MockRuntime>, cmd: &str, args: Value) -> Result<Value, Value> {
        get_ipc_response(w, tauri::webview::InvokeRequest {
            cmd: cmd.into(),
            callback: tauri::ipc::CallbackFn(0),
            error: tauri::ipc::CallbackFn(1),
            url: "tauri://localhost".parse().unwrap(),
            body: tauri::ipc::InvokeBody::Json(args),
            headers: Default::default(),
            invoke_key: INVOKE_KEY.to_string(),
        })
        .map(|b| b.deserialize::<Value>().unwrap())
    }

    #[test]
    fn commands_work_end_to_end_and_only_delete_own_files() {
        let tmp = tempfile::tempdir().unwrap();
        let dir = tmp.path().join("data");
        let outside = tmp.path().join("original.jpg");
        fs::write(&outside, b"user's own file").unwrap();

        let app = with_commands(mock_builder())
            .manage(open_app(dir.clone()).unwrap())
            .build(mock_context(noop_assets()))
            .unwrap();
        let w = tauri::WebviewWindowBuilder::new(&app, "main", Default::default()).build().unwrap();

        let snap = call(&w, "create_album", json!({"name": "ตรวจงาน", "parentId": null})).unwrap();
        let album = snap["albums"][0]["id"].as_str().unwrap().to_string();
        let snap = call(&w, "create_album", json!({"name": "ช่วง 1", "parentId": album})).unwrap();
        let sub = snap["albums"][0]["id"].as_str().unwrap().to_string();

        let inside = dir.join("a.jpg");
        fs::write(&inside, b"img").unwrap();
        call(&w, "add_photo", json!({"albumId": album, "path": inside, "lat": 13.8, "lng": 100.3})).unwrap();
        let snap = call(&w, "add_photo", json!({"albumId": album, "path": outside, "lat": null, "lng": null})).unwrap();
        let ids: Vec<String> = snap["photos"].as_array().unwrap().iter().map(|p| p["id"].as_str().unwrap().to_string()).collect();
        assert_eq!(ids.len(), 2);

        // native layer hands over a temp file: it is copied into app storage and the temp removed
        let tmp_img = tmp.path().join("cam.jpg");
        fs::write(&tmp_img, b"camera").unwrap();
        let snap = call(&w, "import_photo", json!({"albumId": album, "src": tmp_img, "lat": 13.7, "lng": 100.5, "address": "ถ.พหลโยธิน"})).unwrap();
        let imp = snap["photos"].as_array().unwrap().iter().find(|p| p["address"] == "ถ.พหลโยธิน").unwrap().clone();
        assert!(imp["path"].as_str().unwrap().starts_with(dir.join("photos").to_str().unwrap()));
        assert!(!tmp_img.exists() && Path::new(imp["path"].as_str().unwrap()).exists());
        let before = fs::read_dir(dir.join("photos")).unwrap().count();
        fs::write(&tmp_img, b"x").unwrap();
        assert!(call(&w, "import_photo", json!({"albumId": "nope", "src": tmp_img, "lat": null, "lng": null, "address": null})).is_err());
        assert!(tmp_img.exists(), "failed import keeps the source");
        assert_eq!(fs::read_dir(dir.join("photos")).unwrap().count(), before, "failed import leaves no stray copy");
        call(&w, "trash", json!({"ids": [imp["id"]]})).unwrap();
        call(&w, "delete_forever", json!({"ids": [imp["id"]]})).unwrap();
        assert!(!Path::new(imp["path"].as_str().unwrap()).exists());

        call(&w, "set_comment", json!({"id": ids[0], "comment": "  ok  "})).unwrap();
        let snap = call(&w, "move_photos", json!({"ids": [ids[0]], "target": sub})).unwrap();
        let moved = snap["photos"].as_array().unwrap().iter().find(|p| p["id"] == ids[0]).unwrap().clone();
        assert_eq!(moved["albumId"], sub);
        assert_eq!(moved["comment"], "ok");

        let snap = call(&w, "trash", json!({"ids": ids})).unwrap();
        assert!(snap["photos"].as_array().unwrap().iter().all(|p| p["inTrash"] == true));
        let snap = call(&w, "restore", json!({"ids": [ids[0]]})).unwrap();
        assert_eq!(snap["photos"].as_array().unwrap().iter().filter(|p| p["inTrash"] == false).count(), 1);

        call(&w, "trash", json!({"ids": [ids[0]]})).unwrap();
        let snap = call(&w, "empty_trash", json!({})).unwrap();
        assert!(snap["photos"].as_array().unwrap().is_empty());
        assert!(!inside.exists(), "file inside app storage is deleted");
        assert!(outside.exists(), "file outside app storage is never touched");

        // survives a restart
        assert!(Store::open(dir.join("data.json")).unwrap().data.albums.len() == 2);
        assert!(call(&w, "rename_album", json!({"id": album, "name": " "})).is_err());
    }

    #[test]
    fn free_limits_apply_until_a_signed_license_is_activated() {
        let seed = [9u8; 32];
        let tmp = tempfile::tempdir().unwrap();
        let app = with_commands(mock_builder())
            .manage(open_app_with(tmp.path().join("data"), vec![albumme_core::public_key(&seed)]).unwrap())
            .build(mock_context(noop_assets()))
            .unwrap();
        let w = tauri::WebviewWindowBuilder::new(&app, "main", Default::default()).build().unwrap();
        for i in 0..3 {
            call(&w, "create_album", json!({"name": format!("a{i}"), "parentId": null})).unwrap();
        }
        assert_eq!(call(&w, "create_album", json!({"name": "4th", "parentId": null})).unwrap_err(), json!("LIMIT_ALBUMS"));

        let code = albumme_core::issue(&seed, "premium_30d", "DEV1", now_ms()).unwrap();
        assert!(call(&w, "activate", json!({"code": code, "device": "OTHER"})).is_err(), "bound to one device");
        assert!(call(&w, "activate", json!({"code": "junk", "device": "DEV1"})).is_err());
        assert_eq!(call(&w, "create_album", json!({"name": "4th", "parentId": null})).unwrap_err(), json!("LIMIT_ALBUMS"));
        let until = call(&w, "activate", json!({"code": code, "device": "DEV1"})).unwrap();
        assert!(until.as_i64().unwrap() > now_ms());
        call(&w, "create_album", json!({"name": "4th", "parentId": null})).unwrap();

        // after a restart the saved license is re-checked
        assert_eq!(call(&w, "saved_license", json!({})).unwrap(), json!(code));
        call(&w, "clear_license", json!({})).unwrap();
        assert_eq!(call(&w, "saved_license", json!({})).unwrap(), json!(""));
        call(&w, "activate", json!({"code": code, "device": "DEV1"})).unwrap(); // put it back for the rest of the test
        assert_eq!(call(&w, "license_status", json!({"device": "DEV1"})).unwrap(), until);
        assert_eq!(call(&w, "license_status", json!({"device": "STOLEN"})).unwrap(), json!(0));
        assert_eq!(call(&w, "create_album", json!({"name": "5th", "parentId": null})).unwrap_err(), json!("LIMIT_ALBUMS"));

        // lapsed plan: the 4th (newest) album is locked, the first three keep working
        let snap = call(&w, "load", json!({})).unwrap();
        let locked = snap["locked"].as_array().unwrap();
        assert_eq!(locked.len(), 1);
        let locked_id = locked[0].clone();
        let free_id = snap["albums"].as_array().unwrap().iter().map(|a| a["id"].clone()).find(|id| *id != locked_id).unwrap();
        assert_eq!(call(&w, "create_album", json!({"name": "sub", "parentId": locked_id})).unwrap_err(), json!("LIMIT_LOCKED"));
        call(&w, "create_album", json!({"name": "sub", "parentId": free_id})).unwrap();
        let p = call(&w, "add_photo", json!({"albumId": free_id, "path": "x.jpg", "lat": null, "lng": null})).unwrap();
        let pid = p["photos"][0]["id"].clone();
        assert_eq!(call(&w, "move_photos", json!({"ids": [pid], "target": locked_id})).unwrap_err(), json!("LIMIT_LOCKED"));

        // a saved time in the future (clock set back afterwards) must not let a lapsed license live again
        call(&w, "sync_clock", json!({"serverMs": until.as_i64().unwrap() + 1000})).unwrap();
        assert_eq!(call(&w, "license_status", json!({"device": "DEV1"})).unwrap(), json!(0));

        let qr = call(&w, "payment_qr", json!({"plan": "premium_14d"})).unwrap();
        assert_eq!(qr[1], json!(33));
        assert!(qr[0].as_str().unwrap().contains("<svg"));
        assert!(call(&w, "payment_qr", json!({"plan": "x"})).is_err());
    }

    #[test]
    fn backup_roundtrip_and_old_albummy_restore_is_premium_only() {
        let seed = [9u8; 32];
        let tmp = tempfile::tempdir().unwrap();
        let app = with_commands(mock_builder())
            .manage(open_app_with(tmp.path().join("data"), vec![albumme_core::public_key(&seed)]).unwrap())
            .build(mock_context(noop_assets()))
            .unwrap();
        let w = tauri::WebviewWindowBuilder::new(&app, "main", Default::default()).build().unwrap();

        // a folder as the old Albummy app wrote it: data.json + <id>.<ext>
        let old = tmp.path().join("Albummy_Backup_old");
        fs::create_dir_all(&old).unwrap();
        fs::write(old.join("photo_1.jpg"), b"jpegbytes").unwrap();
        fs::write(old.join("photo_3.jpg"), b"jpegbytes").unwrap(); // real old backups: record says "jpeg", the file is .jpg
        fs::write(old.join("data.json"), r#"{"format":"albummy-backup-v1","albums":[{"id":"album_1","name":"Old","parentId":null,"createdAt":"2026-10-01T00:00:00.000Z"}],
          "photos":[{"id":"photo_1","albumId":"album_1","uri":"file:///old.jpg","createdAt":"2026-10-02T00:00:00.000Z","latitude":13.8,"longitude":100.3,"comment":"hi","backupExt":"jpg","hasFile":true},
                    {"id":"photo_3","albumId":"album_1","uri":"file:///x3.jpeg","createdAt":"2026-10-04T00:00:00.000Z","backupExt":"jpeg","hasFile":true},
                    {"id":"photo_2","albumId":"album_1","uri":"file:///gone.jpg","createdAt":"2026-10-03T00:00:00.000Z","backupExt":"jpg","hasFile":false}]}"#).unwrap();

        assert_eq!(call(&w, "restore_backup", json!({"dir": old.to_string_lossy()})).unwrap_err(), json!("LIMIT_RESTORE"));
        let code = albumme_core::issue(&seed, "premium_30d", "DEV1", now_ms()).unwrap();
        call(&w, "activate", json!({"code": code, "device": "DEV1"})).unwrap();
        let r = call(&w, "restore_backup", json!({"dir": old.to_string_lossy()})).unwrap();
        assert_eq!(r[1]["photosAdded"], json!(2), "both the .jpg and the jpeg-vs-jpg photo are found");
        assert_eq!(r[2], json!(1), "the photo without a file is skipped");
        assert_eq!((r[3].clone(), r[4].clone()), (json!(3), json!(2)), "3 records in the backup, 2 image files in the folder");
        let photo = r[0]["photos"].as_array().unwrap().iter().find(|p| p["id"] == "photo_1").unwrap();
        assert_eq!(photo["comment"], json!("hi"));
        assert!(std::path::Path::new(photo["path"].as_str().unwrap()).is_file(), "image copied into the app");
        assert!(!old.exists(), "temporary restore folder is removed");

        // our own manifest is readable by the same parser (new -> new)
        let m = call(&w, "backup_manifest", json!({})).unwrap();
        assert_eq!(m[1], json!(2));
        let parsed = albumme_core::parse_backup(&fs::read_to_string(m[0].as_str().unwrap()).unwrap()).unwrap();
        assert!(parsed.photos[0].has_file && parsed.photos[0].backup_ext.as_deref() == Some("jpg"));
    }
}
