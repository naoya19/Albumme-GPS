//! Albumme GPS core: pure-Rust data layer (no UI, no Android), so it can be
//! unit-tested anywhere. The Tauri app and the Android glue sit on top of it.
mod backup;
mod model;
mod store;
mod thai;

pub use backup::{parse_backup, BackupFile, MergeReport};
pub use model::{Album, Error, Photo};
pub use store::{Data, Store};
pub use thai::{day_key, format_thai_date};
