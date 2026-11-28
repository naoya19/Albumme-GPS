//! Prints a sample snapshot as JSON (used to smoke-test the web UI against real Rust output).
use albumme_core::Data;
fn main() {
    let mut d = Data::default();
    let a = d.create_album("ตรวจงาน", None, "2026-10-15T02:00:00.000Z").unwrap();
    let s = d.create_album("ช่วง 1", Some(&a.id), "2026-10-15T03:00:00.000Z").unwrap();
    let p = d.add_photo(&a.id, "/data/a.jpg", Some(13.79), Some(100.32), "2026-10-16T02:42:00.000Z").unwrap();
    d.set_comment(&p.id, "เสาไฟ");
    d.add_photo(&s.id, "/data/b.jpg", None, None, "2026-10-15T07:20:00.000Z").unwrap();
    let t = d.add_photo(&a.id, "/data/c.jpg", None, None, "2026-10-14T09:00:00.000Z").unwrap();
    d.trash(&[t.id], "2026-11-20T00:00:00.000Z");
    println!("{}", serde_json::to_string(&d.snapshot()).unwrap());
}
