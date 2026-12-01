use serde::{Deserialize, Serialize};

#[derive(Debug, thiserror::Error)]
pub enum Error {
    #[error("ไม่พบอัลบั้ม")]
    AlbumNotFound,
    #[error("กรุณากรอกชื่ออัลบั้ม")]
    EmptyName,
    #[error("รองรับอัลบั้มซ้อนได้แค่ 1 ชั้นเท่านั้น")]
    TooDeep,
    #[error("LIMIT_ALBUMS")]
    LimitAlbums,
    #[error("LIMIT_PHOTOS")]
    LimitPhotos,
    #[error("LIMIT_SUBALBUMS")]
    LimitSubalbums,
    #[error("LIMIT_LOCKED")]
    LimitLocked,
    #[error("LIMIT_RESTORE")]
    LimitRestore,
    #[error("รหัสไม่ถูกต้อง หรือไม่ใช่ของเครื่องนี้")]
    BadLicense,
    #[error("รหัสนี้หมดอายุแล้ว")]
    LicenseExpired,
    #[error("เบอร์พร้อมเพย์ไม่ถูกต้อง")]
    BadPhone,
    #[error("ไฟล์สำรองนี้ไม่ใช่รูปแบบที่แอปรู้จัก")]
    BadBackup,
    #[error("io: {0}")]
    Io(#[from] std::io::Error),
    #[error("json: {0}")]
    Json(#[from] serde_json::Error),
}

/// Field names are camelCase so records line up with the old Albummy backup
/// (`albummy-backup-v1`) and can be imported as-is.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Album {
    pub id: String,
    pub name: String,
    #[serde(default)]
    pub parent_id: Option<String>,
    #[serde(default)]
    pub created_at: String,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Photo {
    pub id: String,
    pub album_id: String,
    /// Absolute path of the image file inside the app's own storage.
    #[serde(alias = "uri")]
    pub path: String,
    #[serde(default)]
    pub created_at: String,
    #[serde(default, alias = "latitude")]
    pub lat: Option<f64>,
    #[serde(default, alias = "longitude")]
    pub lng: Option<f64>,
    #[serde(default)]
    pub address: Option<String>,
    #[serde(default)]
    pub comment: String,
    /// Some(timestamp) = in the trash.
    #[serde(default)]
    pub deleted_at: Option<String>,
}
