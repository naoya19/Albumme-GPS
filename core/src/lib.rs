//! Albumme GPS core: pure-Rust data layer (no UI, no Android), so it can be
//! unit-tested anywhere. The Tauri app and the Android glue sit on top of it.
mod backup;
mod model;
mod store;
mod thai;
mod view;

pub use backup::{parse_backup, BackupFile, MergeReport};
pub use model::{Album, Error, Photo};
pub use store::{Data, Store, FREE_MAIN_ALBUMS, FREE_PHOTOS_PER_ALBUM};
pub use thai::{day_key, format_thai_date, format_thai_time};
pub use view::{AlbumView, PhotoView, Snapshot};
