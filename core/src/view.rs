use crate::store::Data;
use crate::thai::{format_thai_date, format_thai_time};
use serde::Serialize;

/// What the web UI renders: the same records, with Thai labels already formatted.
#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct AlbumView {
    pub id: String,
    pub parent_id: Option<String>,
    pub name: String,
    pub created_at: String,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PhotoView {
    pub id: String,
    pub album_id: String,
    pub path: String,
    pub date_label: String,
    pub time_label: String,
    pub lat: Option<f64>,
    pub lng: Option<f64>,
    pub address: String,
    pub comment: String,
    pub in_trash: bool,
}

#[derive(Debug, Serialize)]
pub struct Snapshot {
    pub albums: Vec<AlbumView>,
    pub photos: Vec<PhotoView>,
    /// Albums outside the free plan's reach; filled in by the app layer, empty with Premium.
    pub locked: Vec<String>,
}

impl Data {
    /// Everything the UI needs in one go. Photos are newest first, as the UI expects.
    pub fn snapshot(&self) -> Snapshot {
        let mut photos: Vec<&crate::Photo> = self.photos.iter().collect();
        photos.sort_by(|a, b| b.created_at.cmp(&a.created_at)); // RFC 3339 UTC strings sort chronologically
        Snapshot {
            locked: vec![],
            albums: self.albums.iter().map(|a| AlbumView {
                id: a.id.clone(),
                parent_id: a.parent_id.clone(),
                name: a.name.clone(),
                created_at: format_thai_date(&a.created_at),
            }).collect(),
            photos: photos.into_iter().map(|p| PhotoView {
                id: p.id.clone(),
                album_id: p.album_id.clone(),
                path: p.path.clone(),
                date_label: format_thai_date(&p.created_at),
                time_label: format_thai_time(&p.created_at),
                lat: p.lat,
                lng: p.lng,
                address: p.address.clone().unwrap_or_default(),
                comment: p.comment.clone(),
                in_trash: p.deleted_at.is_some(),
            }).collect(),
        }
    }
}
