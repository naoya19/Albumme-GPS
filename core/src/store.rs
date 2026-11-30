use crate::model::{Album, Error, Photo};
use crate::thai::{day_key, format_thai_date};
use chrono::{DateTime, Duration, Utc};
use serde::{Deserialize, Serialize};
use std::collections::HashSet;
use std::path::{Path, PathBuf};

#[derive(Debug, Default, Clone, Serialize, Deserialize)]
pub struct Data {
    pub albums: Vec<Album>,
    pub photos: Vec<Photo>,
}

pub const FREE_MAIN_ALBUMS: usize = 3;
pub const FREE_PHOTOS_PER_ALBUM: usize = 30;
pub const FREE_SUB_ALBUMS: usize = 3;

fn new_id(prefix: &str) -> String {
    format!("{prefix}_{}", uuid::Uuid::new_v4().simple())
}

fn ts(iso: &str) -> i64 {
    DateTime::parse_from_rfc3339(iso).map(|d| d.timestamp_millis()).unwrap_or(0)
}

impl Data {
    // ---------- albums ----------
    pub fn album(&self, id: &str) -> Option<&Album> {
        self.albums.iter().find(|a| a.id == id)
    }

    /// "Parent - Child" for sub-albums, else the name.
    pub fn full_name(&self, id: &str) -> String {
        let Some(a) = self.album(id) else { return String::new() };
        match a.parent_id.as_deref().and_then(|p| self.album(p)) {
            Some(p) => format!("{} - {}", p.name, a.name),
            None => a.name.clone(),
        }
    }

    pub fn create_album(&mut self, name: &str, parent_id: Option<&str>, now: &str) -> Result<Album, Error> {
        let name = name.trim();
        if name.is_empty() {
            return Err(Error::EmptyName);
        }
        if let Some(pid) = parent_id {
            let parent = self.album(pid).ok_or(Error::AlbumNotFound)?;
            if parent.parent_id.is_some() {
                return Err(Error::TooDeep);
            }
        }
        let album = Album {
            id: new_id("album"),
            name: name.to_string(),
            parent_id: parent_id.map(str::to_string),
            created_at: now.to_string(),
        };
        self.albums.insert(0, album.clone());
        Ok(album)
    }

    /// Albums that keep every feature on the free plan: the 3 oldest main albums plus the 3 oldest
    /// sub-albums inside each of them. Everything else (only present after a Premium plan lapsed) is locked.
    pub fn free_albums(&self) -> HashSet<&str> {
        let mut free: HashSet<&str> =
            self.albums.iter().rev().filter(|a| a.parent_id.is_none()).take(FREE_MAIN_ALBUMS).map(|a| a.id.as_str()).collect();
        let mut per_parent: std::collections::HashMap<&str, usize> = Default::default();
        let subs: Vec<&str> = self.albums.iter().rev()
            .filter(|a| a.parent_id.as_deref().is_some_and(|p| free.contains(p)))
            .filter(|a| {
                let n = per_parent.entry(a.parent_id.as_deref().unwrap()).or_default();
                *n += 1;
                *n <= FREE_SUB_ALBUMS
            })
            .map(|a| a.id.as_str()).collect();
        free.extend(subs);
        free
    }

    pub fn locked_albums(&self) -> Vec<String> {
        let free = self.free_albums();
        self.albums.iter().filter(|a| !free.contains(a.id.as_str())).map(|a| a.id.clone()).collect()
    }

    /// Free plan: 3 main albums and 3 sub-albums per main album, and sub-albums only inside a free album.
    pub fn check_free_album(&self, parent_id: Option<&str>) -> Result<(), Error> {
        match parent_id {
            None if self.albums.iter().filter(|a| a.parent_id.is_none()).count() >= FREE_MAIN_ALBUMS => Err(Error::LimitAlbums),
            None => Ok(()),
            Some(p) if !self.free_albums().contains(p) => Err(Error::LimitLocked),
            Some(p) if self.albums.iter().filter(|a| a.parent_id.as_deref() == Some(p)).count() >= FREE_SUB_ALBUMS => Err(Error::LimitSubalbums),
            Some(_) => Ok(()),
        }
    }

    fn live_count(&self, album_id: &str) -> usize {
        self.photos.iter().filter(|p| p.deleted_at.is_none() && p.album_id == album_id).count()
    }

    /// Free plan: only free albums take photos, at most 30 live photos each (trashed ones do not count).
    pub fn check_free_photo(&self, album_id: &str) -> Result<(), Error> {
        if !self.free_albums().contains(album_id) {
            return Err(Error::LimitLocked);
        }
        if self.live_count(album_id) >= FREE_PHOTOS_PER_ALBUM {
            return Err(Error::LimitPhotos);
        }
        Ok(())
    }

    /// Free plan: photos move only between free albums, and the target keeps its 30-photo cap.
    pub fn check_free_move(&self, ids: &[String], target: &str) -> Result<(), Error> {
        let free = self.free_albums();
        if !free.contains(target) {
            return Err(Error::LimitLocked);
        }
        let moving: Vec<&Photo> = self.photos.iter().filter(|p| ids.contains(&p.id)).collect();
        if moving.iter().any(|p| !free.contains(p.album_id.as_str())) {
            return Err(Error::LimitLocked);
        }
        let incoming = moving.iter().filter(|p| p.deleted_at.is_none() && p.album_id != target).count();
        if self.live_count(target) + incoming > FREE_PHOTOS_PER_ALBUM {
            return Err(Error::LimitPhotos);
        }
        Ok(())
    }

    pub fn rename_album(&mut self, id: &str, name: &str) -> Result<(), Error> {
        let name = name.trim();
        if name.is_empty() {
            return Err(Error::EmptyName);
        }
        let a = self.albums.iter_mut().find(|a| a.id == id).ok_or(Error::AlbumNotFound)?;
        a.name = name.to_string();
        Ok(())
    }

    /// Removes the album, its sub-albums and their photo records. Returns the
    /// removed photos so the caller can delete the image files.
    pub fn delete_album(&mut self, id: &str) -> Vec<Photo> {
        let mut ids: HashSet<String> = self
            .albums.iter().filter(|a| a.parent_id.as_deref() == Some(id)).map(|a| a.id.clone()).collect();
        ids.insert(id.to_string());
        self.albums.retain(|a| !ids.contains(&a.id));
        let (gone, keep): (Vec<_>, Vec<_>) = std::mem::take(&mut self.photos).into_iter().partition(|p| ids.contains(&p.album_id));
        self.photos = keep;
        gone
    }

    // ---------- photos ----------
    /// Live (non-trashed) photos of an album, newest first.
    pub fn photos_in(&self, album_id: &str, with_subalbums: bool) -> Vec<&Photo> {
        let mut ids: HashSet<&str> = HashSet::from([album_id]);
        if with_subalbums {
            ids.extend(self.albums.iter().filter(|a| a.parent_id.as_deref() == Some(album_id)).map(|a| a.id.as_str()));
        }
        let mut v: Vec<&Photo> = self.photos.iter().filter(|p| p.deleted_at.is_none() && ids.contains(p.album_id.as_str())).collect();
        v.sort_by_key(|p| std::cmp::Reverse(ts(&p.created_at)));
        v
    }

    /// Cover = newest live photo (derived, so it can never go stale).
    pub fn cover(&self, album_id: &str) -> Option<&str> {
        self.photos_in(album_id, true).first().map(|p| p.path.as_str())
    }

    pub fn add_photo(&mut self, album_id: &str, path: &str, lat: Option<f64>, lng: Option<f64>, now: &str) -> Result<Photo, Error> {
        self.album(album_id).ok_or(Error::AlbumNotFound)?;
        let p = Photo {
            id: new_id("photo"),
            album_id: album_id.to_string(),
            path: path.to_string(),
            created_at: now.to_string(),
            lat, lng,
            address: None,
            comment: String::new(),
            deleted_at: None,
        };
        self.photos.insert(0, p.clone());
        Ok(p)
    }

    pub fn set_comment(&mut self, photo_id: &str, comment: &str) {
        if let Some(p) = self.photos.iter_mut().find(|p| p.id == photo_id) {
            p.comment = comment.trim().to_string();
        }
    }

    // ---------- trash ----------
    pub fn trash(&mut self, ids: &[String], now: &str) {
        for p in self.photos.iter_mut().filter(|p| ids.contains(&p.id)) {
            p.deleted_at = Some(now.to_string());
        }
    }

    pub fn restore(&mut self, ids: &[String]) {
        for p in self.photos.iter_mut().filter(|p| ids.contains(&p.id)) {
            p.deleted_at = None;
        }
    }

    pub fn trashed(&self) -> Vec<&Photo> {
        let mut v: Vec<&Photo> = self.photos.iter().filter(|p| p.deleted_at.is_some()).collect();
        v.sort_by_key(|p| std::cmp::Reverse(p.deleted_at.as_deref().map(ts)));
        v
    }

    /// Permanently removes the given photos. Returns them so the caller can delete the files.
    pub fn delete_forever(&mut self, ids: &[String]) -> Vec<Photo> {
        let (gone, keep): (Vec<_>, Vec<_>) = std::mem::take(&mut self.photos).into_iter().partition(|p| ids.contains(&p.id));
        self.photos = keep;
        gone
    }

    /// Permanently removes photos trashed more than `days` ago.
    pub fn purge_expired(&mut self, days: i64, now: DateTime<Utc>) -> Vec<Photo> {
        let cutoff = (now - Duration::days(days)).timestamp_millis();
        let ids: Vec<String> = self.photos.iter()
            .filter(|p| p.deleted_at.as_deref().map(|d| ts(d) < cutoff).unwrap_or(false))
            .map(|p| p.id.clone()).collect();
        self.delete_forever(&ids)
    }

    // ---------- move / search / grouping ----------
    pub fn move_photos(&mut self, ids: &[String], target_album: &str) -> Result<(), Error> {
        self.album(target_album).ok_or(Error::AlbumNotFound)?;
        for p in self.photos.iter_mut().filter(|p| ids.contains(&p.id)) {
            p.album_id = target_album.to_string();
        }
        Ok(())
    }

    /// Every live photo whose comment, address, Thai date or album name contains all search terms.
    pub fn search(&self, query: &str) -> Vec<&Photo> {
        let terms: Vec<String> = query.split_whitespace().map(str::to_lowercase).collect();
        if terms.is_empty() {
            return vec![];
        }
        let mut v: Vec<&Photo> = self.photos.iter().filter(|p| p.deleted_at.is_none()).filter(|p| {
            let hay = format!("{} {} {} {}", p.comment, p.address.as_deref().unwrap_or(""), format_thai_date(&p.created_at), self.full_name(&p.album_id)).to_lowercase();
            terms.iter().all(|t| hay.contains(t))
        }).collect();
        v.sort_by_key(|p| std::cmp::Reverse(ts(&p.created_at)));
        v
    }

    /// Photos (already newest-first) grouped by calendar day: (Thai date label, photos).
    pub fn group_by_day<'a>(photos: &[&'a Photo]) -> Vec<(String, Vec<&'a Photo>)> {
        let mut out: Vec<(String, String, Vec<&Photo>)> = vec![];
        for p in photos {
            let key = day_key(&p.created_at);
            match out.last_mut() {
                Some((k, _, list)) if *k == key => list.push(p),
                _ => out.push((key, format_thai_date(&p.created_at), vec![p])),
            }
        }
        out.into_iter().map(|(_, label, list)| (label, list)).collect()
    }
}

/// `Data` persisted as one JSON file, written atomically (temp file + rename)
/// so a crash mid-save can never leave a half-written database.
// shortcut: whole-file JSON, fine for thousands of photos; move to SQLite if it ever gets slow.
pub struct Store {
    path: PathBuf,
    pub data: Data,
}

impl Store {
    pub fn open(path: impl AsRef<Path>) -> Result<Self, Error> {
        let path = path.as_ref().to_path_buf();
        let data = match std::fs::read_to_string(&path) {
            Ok(s) => serde_json::from_str(&s)?,
            Err(e) if e.kind() == std::io::ErrorKind::NotFound => Data::default(),
            Err(e) => return Err(e.into()),
        };
        Ok(Self { path, data })
    }

    pub fn save(&self) -> Result<(), Error> {
        let tmp = self.path.with_extension("json.tmp");
        std::fs::write(&tmp, serde_json::to_vec(&self.data)?)?;
        std::fs::rename(&tmp, &self.path)?;
        Ok(())
    }
}
