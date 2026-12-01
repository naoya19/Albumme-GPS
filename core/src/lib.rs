//! Albumme GPS core: pure-Rust data layer (no UI, no Android), so it can be
//! unit-tested anywhere. The Tauri app and the Android glue sit on top of it.
mod backup;
mod model;
mod pay;
mod trusted;
mod store;
mod thai;
mod view;

pub use backup::{parse_backup, BackupFile, MergeReport};
pub use model::{Album, Error, Photo};
pub use store::{Data, Store, FREE_MAIN_ALBUMS, FREE_PHOTOS_PER_ALBUM, FREE_SUB_ALBUMS};
pub use thai::{day_key, format_thai_date, format_thai_time};
pub use view::{AlbumView, PhotoView, Snapshot};
pub use pay::{issue, issue_until, token_parts, plan, promptpay_payload, public_key, qr_svg, verify, Plan, FOREVER_MS, PLANS};
pub use pay::{b64, unb64};
pub use trusted::TRUSTED_KEYS;
