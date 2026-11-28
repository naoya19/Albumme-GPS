# Albumme GPS

แอป Android ถ่ายรูปแยกอัลบั้มพร้อมบันทึกตำแหน่ง GPS (เขียนใหม่ด้วย Rust แยกจาก Albummy เดิม)

## โครงสร้าง
- `core/` — ตรรกะข้อมูลทั้งหมดเป็น Rust ล้วน (อัลบั้ม, รูป, ถังขยะ, ย้าย, ค้นหา, จัดกลุ่มตามวันที่, นำเข้าไฟล์สำรอง Albummy) ทดสอบได้ด้วย `cargo test`
- `ui/` — UI kit HTML/CSS/JS จาก Gemini เปิดในเบราว์เซอร์ธรรมดาจะเป็นโหมดเดโม (ข้อมูลตัวอย่างในหน่วยความจำ) แต่ถ้าเปิดในแอป Tauri จะอ่าน/เขียนข้อมูลจริงผ่าน `core`
- `src-tauri/` — ชั้น Tauri 2 บางๆ: แต่ละคำสั่ง (`create_album`, `trash`, `move_photos` ฯลฯ) แก้ข้อมูลผ่าน `core` บันทึกแบบ atomic แล้วคืน snapshot ให้ UI วาดใหม่ ลบไฟล์ได้เฉพาะไฟล์ในที่เก็บของแอปเอง
- `ui-test/` — เทสต์ UI ด้วย Chromium: ตรวจว่า UI เรียกคำสั่งถูกชื่อ/พารามิเตอร์ตรงกับฝั่ง Rust

## แผน
1. [x] `core` + ชุดทดสอบ + นำเข้าไฟล์สำรองของ Albummy เดิม
2. [x] ห่อด้วย Tauri 2 ต่อ `ui/` เข้ากับ `core` (อัลบั้ม, ถังขยะ, ย้ายรูป, คอมเมนต์ ใช้ข้อมูลจริงแล้ว; ไอคอนจากโลโก้; package id `com.patipan.albummegps`) — ยังไม่ได้ build เป็น Android
3. [ ] ส่วน native Android (Kotlin): กล้อง, เลือกรูปจาก Gallery, GPS, บันทึกลง Pictures, แชร์ทั่วไป/LINE, เปิด Google Maps
4. [ ] สำรอง/กู้คืน (เลือกโฟลเดอร์), ไอคอน/โลโก้, build APK ด้วย GitHub Actions

## รันเทสต์
```
cargo test -p albumme-core      # ตรรกะข้อมูล
cargo test -p albumme-app       # คำสั่ง Tauri ผ่าน IPC จริง (ต้องมี webkit2gtk-4.1-dev บน Linux)
cargo run -q -p albumme-core --example snapshot > snap.json && python3 ui-test/smoke.py snap.json
```

## ข้อควรระวัง
- package id ต้องไม่ซ้ำกับ Albummy เดิม (`com.patipan.photoalbumgps`) เพื่อติดตั้งคู่กันได้ และ **เปลี่ยนไม่ได้หลังเผยแพร่**
- keystore สำหรับเซ็นแอปต้องสำรองไว้หลายที่ ห้าม commit เข้า repo
