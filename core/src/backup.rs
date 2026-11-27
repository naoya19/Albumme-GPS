use crate::model::{Album, Error, Photo};
use crate::store::Data;
use serde::{Deserialize, Serialize};
use std::collections::HashSet;

/// Backup written by the old Albummy app (`data.json` in `Albummy_Backup_<date>`).
const FORMAT: &str = "albummy-backup-v1";

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct BackupFile {
    pub format: String,
    pub albums: Vec<Album>,
    pub photos: Vec<BackupPhoto>,
}

/// A photo record in the backup. `has_file` tells whether the image file was
/// saved next to data.json (named `<id>.<backup_ext>`).
#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct BackupPhoto {
    #[serde(flatten)]
    pub photo: Photo,
    #[serde(default)]
    pub backup_ext: Option<String>,
    #[serde(default)]
    pub has_file: bool,
}

#[derive(Debug, Default, PartialEq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct MergeReport {
    pub albums_added: usize,
    pub photos_added: usize,
    pub already_had: usize,
}

pub fn parse_backup(json: &str) -> Result<BackupFile, Error> {
    let b: BackupFile = serde_json::from_str(json)?;
    if b.format != FORMAT {
        return Err(Error::BadBackup);
    }
    Ok(b)
}

impl Data {
    /// Adds albums/photos whose id is not present yet; never overwrites or deletes.
    /// `photos` must already have their `path` pointing at the copied image file.
    pub fn merge(&mut self, albums: Vec<Album>, photos: Vec<Photo>) -> MergeReport {
        let have_albums: HashSet<String> = self.albums.iter().map(|a| a.id.clone()).collect();
        let have_photos: HashSet<String> = self.photos.iter().map(|p| p.id.clone()).collect();
        let new_albums: Vec<Album> = albums.into_iter().filter(|a| !have_albums.contains(&a.id)).collect();
        let total = photos.len();
        let new_photos: Vec<Photo> = photos.into_iter().filter(|p| !have_photos.contains(&p.id)).collect();
        let report = MergeReport { albums_added: new_albums.len(), photos_added: new_photos.len(), already_had: total - new_photos.len() };
        self.albums.extend(new_albums);
        self.photos.extend(new_photos);
        report
    }
}
