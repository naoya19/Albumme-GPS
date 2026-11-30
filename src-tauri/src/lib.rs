//! Thin Tauri layer: every command locks the store, applies one change from
//! `albumme-core`, saves, and returns a fresh snapshot for the UI to render.
use albumme_core::{Data, Error, Photo, Snapshot, Store};
use std::{fs, path::{Path, PathBuf}, sync::{atomic::{AtomicBool, Ordering}, Mutex}};
use tauri::{Manager, State};

const TRASH_DAYS: i64 = 30;

struct App {
    store: Mutex<Store>,
    dir: PathBuf,
    /// Set by the UI from the Play Billing result; false = free plan limits apply.
    premium: AtomicBool,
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
    Ok((out, store.data.snapshot()))
}

#[tauri::command]
fn load(app: State<App>) -> Result<Snapshot, String> {
    Ok(app.store.lock().map_err(|e| e.to_string())?.data.snapshot())
}

#[tauri::command]
fn set_premium(app: State<App>, premium: bool) -> Result<(), String> {
    app.premium.store(premium, Ordering::Relaxed);
    Ok(())
}

#[tauri::command]
fn create_album(app: State<App>, name: String, parent_id: Option<String>) -> Result<Snapshot, String> {
    edit(&app, |d| {
        if !app.premium.load(Ordering::Relaxed) {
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
        if !app.premium.load(Ordering::Relaxed) {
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
    let mut dest = photos.join(format!("{}.{ext}", chrono::Utc::now().timestamp_millis()));
    let mut n = 1;
    while dest.exists() {
        dest = photos.join(format!("{}-{n}.{ext}", chrono::Utc::now().timestamp_millis()));
        n += 1;
    }
    fs::copy(&src, &dest).map_err(|e| e.to_string())?;
    let dest_str = dest.to_string_lossy().to_string();
    let res = edit(&app, |d| {
        if !app.premium.load(Ordering::Relaxed) {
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
    edit(&app, |d| d.move_photos(&ids, &target)).map(|(_, s)| s)
}

/// Opens the database in `dir` and removes photos that sat in the trash too long.
fn open_app(dir: PathBuf) -> Result<App, Error> {
    fs::create_dir_all(&dir)?;
    let mut store = Store::open(dir.join("data.json"))?;
    let expired = store.data.purge_expired(TRASH_DAYS, chrono::Utc::now());
    if !expired.is_empty() {
        store.save()?;
        remove_files(&expired, &dir);
    }
    Ok(App { store: Mutex::new(store), dir, premium: AtomicBool::new(false) })
}

fn with_commands<R: tauri::Runtime>(b: tauri::Builder<R>) -> tauri::Builder<R> {
    b.invoke_handler(tauri::generate_handler![
        load, set_premium, create_album, rename_album, delete_album, add_photo, import_photo, set_comment,
        trash, restore, delete_forever, empty_trash, move_photos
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
    fn free_limits_apply_until_premium_is_set() {
        let tmp = tempfile::tempdir().unwrap();
        let app = with_commands(mock_builder())
            .manage(open_app(tmp.path().join("data")).unwrap())
            .build(mock_context(noop_assets()))
            .unwrap();
        let w = tauri::WebviewWindowBuilder::new(&app, "main", Default::default()).build().unwrap();
        for i in 0..3 {
            call(&w, "create_album", json!({"name": format!("a{i}"), "parentId": null})).unwrap();
        }
        let err = call(&w, "create_album", json!({"name": "4th", "parentId": null})).unwrap_err();
        assert_eq!(err, json!("LIMIT_ALBUMS"));
        call(&w, "set_premium", json!({"premium": true})).unwrap();
        call(&w, "create_album", json!({"name": "4th", "parentId": null})).unwrap();
    }
}
