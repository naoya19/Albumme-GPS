use albumme_core::*;
use chrono::{TimeZone, Utc};

const NOW: &str = "2026-11-27T10:00:00Z";


fn sample() -> (Data, String, String) {
    let mut d = Data::default();
    let a = d.create_album("ตรวจงาน", None, NOW).unwrap();
    let b = d.create_album("ช่วง 1", Some(&a.id), NOW).unwrap();
    (d, a.id, b.id)
}

#[test]
fn albums_nest_one_level_only() {
    let (mut d, a, b) = sample();
    assert!(matches!(d.create_album("x", Some(&b), NOW), Err(Error::TooDeep)));
    assert!(matches!(d.create_album("  ", None, NOW), Err(Error::EmptyName)));
    assert_eq!(d.full_name(&b), "ตรวจงาน - ช่วง 1");
    assert_eq!(d.full_name(&a), "ตรวจงาน");
}

#[test]
fn trash_restore_and_cover() {
    let (mut d, a, _) = sample();
    let p1 = d.add_photo(&a, "/p1.jpg", Some(13.8), Some(100.3), "2026-11-01T01:00:00Z").unwrap();
    let p2 = d.add_photo(&a, "/p2.jpg", None, None, "2026-11-02T01:00:00Z").unwrap();
    assert_eq!(d.cover(&a), Some("/p2.jpg"));
    d.trash(&[p2.id.clone()], NOW);
    assert_eq!(d.cover(&a), Some("/p1.jpg"));
    assert_eq!(d.photos_in(&a, true).len(), 1);
    assert_eq!(d.trashed().len(), 1);
    d.restore(&[p2.id]);
    assert_eq!(d.cover(&a), Some("/p2.jpg"));
    assert_eq!(d.trashed().len(), 0);
    let _ = p1;
}

#[test]
fn purge_only_after_retention() {
    let (mut d, a, _b) = sample();
    let old = d.add_photo(&a, "/old.jpg", None, None, NOW).unwrap();
    let recent = d.add_photo(&a, "/recent.jpg", None, None, NOW).unwrap();
    d.trash(&[old.id.clone()], "2026-10-01T00:00:00Z");
    d.trash(&[recent.id.clone()], "2026-11-20T00:00:00Z");
    let removed = d.purge_expired(30, Utc.with_ymd_and_hms(2026, 11, 27, 0, 0, 0).unwrap());
    assert_eq!(removed.len(), 1);
    assert_eq!(removed[0].id, old.id);
    assert_eq!(d.trashed().len(), 1);
}

#[test]
fn move_and_delete_album_cascade() {
    let (mut d, a, b) = sample();
    let p = d.add_photo(&a, "/p.jpg", None, None, NOW).unwrap();
    d.move_photos(&[p.id.clone()], &b).unwrap();
    assert_eq!(d.photos_in(&a, false).len(), 0);
    assert_eq!(d.photos_in(&a, true).len(), 1);
    assert!(matches!(d.move_photos(&[p.id], "nope"), Err(Error::AlbumNotFound)));
    let gone = d.delete_album(&a);
    assert_eq!(gone.len(), 1);
    assert!(d.albums.is_empty() && d.photos.is_empty());
}

#[test]
fn search_matches_comment_date_and_album() {
    let (mut d, a, _) = sample();
    let p = d.add_photo(&a, "/p.jpg", None, None, "2026-10-23T03:00:00Z").unwrap();
    d.set_comment(&p.id, "  เสาไฟกิ่งเดี่ยว ");
    assert_eq!(d.search("เสาไฟ").len(), 1);
    assert_eq!(d.search("ตุลาคม 2569").len(), 1);
    assert_eq!(d.search("ตรวจงาน เสาไฟ").len(), 1);
    assert_eq!(d.search("พฤศจิกายน").len(), 0);
    assert_eq!(d.search("   ").len(), 0);
    d.trash(&[p.id], NOW);
    assert_eq!(d.search("เสาไฟ").len(), 0);
}

#[test]
fn groups_by_thai_day_with_bangkok_offset() {
    let (mut d, a, _) = sample();
    // 17:30Z on the 22nd is already the 23rd in Thailand (UTC+7).
    d.add_photo(&a, "/1.jpg", None, None, "2026-10-22T17:30:00Z").unwrap();
    d.add_photo(&a, "/2.jpg", None, None, "2026-10-23T02:00:00Z").unwrap();
    d.add_photo(&a, "/3.jpg", None, None, "2026-10-20T02:00:00Z").unwrap();
    let live = d.photos_in(&a, true);
    let groups = Data::group_by_day(&live);
    assert_eq!(groups.len(), 2);
    assert_eq!(groups[0].0, "23 ตุลาคม 2569");
    assert_eq!(groups[0].1.len(), 2);
}

#[test]
fn imports_old_albummy_backup_without_overwriting() {
    let json = r#"{"format":"albummy-backup-v1","exportedAt":"2026-10-23T00:00:00Z",
      "albums":[{"id":"album_1","name":"A","parentId":null,"createdAt":"2026-10-01T00:00:00.000Z","coverUri":"file:///x.jpg"}],
      "photos":[{"id":"photo_1","albumId":"album_1","uri":"file:///old.jpg","createdAt":"2026-10-02T00:00:00.000Z",
                 "latitude":13.8,"longitude":100.3,"address":null,"comment":"hi","deletedAt":null,"backupExt":"jpg","hasFile":true},
                {"id":"photo_2","albumId":"album_1","uri":"file:///gone.jpg","createdAt":"2026-10-03T00:00:00.000Z",
                 "latitude":null,"longitude":null,"comment":"","backupExt":"jpg","hasFile":false}]}"#;
    let b = parse_backup(json).unwrap();
    assert_eq!(b.photos.len(), 2);
    assert!(b.photos[0].has_file && !b.photos[1].has_file);
    assert_eq!(b.photos[0].photo.lat, Some(13.8));
    let photos: Vec<Photo> = b.photos.into_iter().filter(|p| p.has_file).map(|p| p.photo).collect();

    let mut d = Data::default();
    let r = d.merge(b.albums.clone(), photos.clone());
    assert_eq!(r, MergeReport { albums_added: 1, photos_added: 1, already_had: 0 });
    d.set_comment("photo_1", "edited after import");
    let r2 = d.merge(b.albums, photos); // importing twice must not duplicate or overwrite
    assert_eq!(r2, MergeReport { albums_added: 0, photos_added: 0, already_had: 1 });
    assert_eq!(d.photos[0].comment, "edited after import");
}

#[test]
fn rejects_unknown_backup_format() {
    assert!(matches!(parse_backup(r#"{"format":"other","albums":[],"photos":[]}"#), Err(Error::BadBackup)));
}

#[test]
fn store_roundtrips_and_survives_missing_file() {
    let dir = tempfile::tempdir().unwrap();
    let path = dir.path().join("db.json");
    let mut s = Store::open(&path).unwrap(); // no file yet -> empty
    assert!(s.data.albums.is_empty());
    s.data.create_album("A", None, NOW).unwrap();
    s.save().unwrap();
    let s2 = Store::open(&path).unwrap();
    assert_eq!(s2.data.albums.len(), 1);
    assert!(!path.with_extension("json.tmp").exists());
}

#[test]
fn thai_date_format() {
    assert_eq!(format_thai_date("2026-10-23T03:00:00Z"), "23 ตุลาคม 2569");
    assert_eq!(format_thai_date("garbage"), "ไม่ทราบวันที่");
}

#[test]
fn snapshot_is_ui_shaped_newest_first() {
    let (mut d, a, _b) = sample();
    let old = d.add_photo(&a, "/old.jpg", None, None, "2026-11-01T02:42:00Z").unwrap();
    let new = d.add_photo(&a, "/new.jpg", Some(13.8), Some(100.3), "2026-11-02T01:00:00Z").unwrap();
    d.trash(&[old.id.clone()], NOW);
    let v = serde_json::to_value(d.snapshot()).unwrap();
    let photos = v["photos"].as_array().unwrap();
    assert_eq!(photos[0]["id"], new.id);
    assert_eq!(photos[0]["albumId"], a);
    assert_eq!(photos[0]["inTrash"], false);
    assert_eq!(photos[0]["lat"], 13.8);
    assert_eq!(photos[1]["inTrash"], true);
    assert_eq!(photos[1]["lat"], serde_json::Value::Null);
    assert_eq!(photos[1]["address"], "");
    // 02:42Z is 09:42 in Thailand, year is Buddhist era
    assert_eq!(photos[1]["timeLabel"], "09:42 น.");
    assert_eq!(photos[1]["dateLabel"], "1 พฤศจิกายน 2569");
    let albums = v["albums"].as_array().unwrap();
    let top = albums.iter().find(|x| x["id"] == a).unwrap();
    assert_eq!(top["parentId"], serde_json::Value::Null);
    assert!(albums.iter().any(|x| x["parentId"] == a));
}

#[test]
fn free_plan_limits() {
    let mut d = Data::default();
    for i in 0..FREE_MAIN_ALBUMS {
        d.check_free_album(None).unwrap();
        d.create_album(&format!("a{i}"), None, NOW).unwrap();
    }
    assert!(matches!(d.check_free_album(None), Err(Error::LimitAlbums)));
    let main = d.albums[0].id.clone();
    for i in 0..FREE_SUB_ALBUMS {
        d.check_free_album(Some(&main)).unwrap();
        d.create_album(&format!("s{i}"), Some(&main), NOW).unwrap();
    }
    assert!(matches!(d.check_free_album(Some(&main)), Err(Error::LimitSubalbums)));
    d.check_free_album(Some(&d.albums.iter().find(|a| a.parent_id.is_none() && a.id != main).unwrap().id.clone())).unwrap(); // per main album
    for _ in 0..FREE_PHOTOS_PER_ALBUM {
        d.check_free_photo(&main).unwrap();
        d.add_photo(&main, "x.jpg", None, None, NOW).unwrap();
    }
    assert!(matches!(d.check_free_photo(&main), Err(Error::LimitPhotos)));
    d.check_free_photo(&d.albums[1].id.clone()).unwrap(); // the limit is per album
    let first = d.photos[0].id.clone();
    d.trash(&[first], NOW);
    d.check_free_photo(&main).unwrap(); // trashed photos free a slot
}

#[test]
fn lapsed_plan_locks_albums_beyond_the_first_three() {
    let mut d = Data::default();
    let ids: Vec<String> = (0..5).map(|i| d.create_album(&format!("a{i}"), None, NOW).unwrap().id).collect();
    assert_eq!(d.locked_albums().len(), 2);
    assert!(d.locked_albums().contains(&ids[3]) && d.locked_albums().contains(&ids[4])); // oldest 3 stay free
    d.add_photo(&ids[0], "x.jpg", None, None, NOW).unwrap();
    let p = d.photos[0].id.clone();
    d.check_free_move(&[p.clone()], &ids[1]).unwrap(); // free -> free
    assert!(matches!(d.check_free_move(&[p.clone()], &ids[3]), Err(Error::LimitLocked)));
    assert!(matches!(d.check_free_photo(&ids[4]), Err(Error::LimitLocked)));
    assert!(matches!(d.check_free_album(Some(&ids[4])), Err(Error::LimitLocked)));
    d.add_photo(&ids[3], "y.jpg", None, None, NOW).unwrap();
    let q = d.photos[0].id.clone();
    assert!(matches!(d.check_free_move(&[q], &ids[0]), Err(Error::LimitLocked))); // out of a locked album
}
