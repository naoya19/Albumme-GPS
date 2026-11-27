# Albumme GPS

แอป Android ถ่ายรูปแยกอัลบั้มพร้อมบันทึกตำแหน่ง GPS (เขียนใหม่ด้วย Rust แยกจาก Albummy เดิม)

## โครงสร้าง
- `core/` — ตรรกะข้อมูลทั้งหมดเป็น Rust ล้วน (อัลบั้ม, รูป, ถังขยะ, ย้าย, ค้นหา, จัดกลุ่มตามวันที่, นำเข้าไฟล์สำรอง Albummy) ทดสอบได้ด้วย `cargo test`
- `ui/` — UI kit HTML/CSS/JS จาก Gemini (ตอนนี้ยังใช้ข้อมูลตัวอย่างในหน่วยความจำ และมี `AndroidBridge` เป็นจุดต่อกับ native)

## แผน
1. [x] `core` + ชุดทดสอบ + นำเข้าไฟล์สำรองของ Albummy เดิม
2. [ ] ห่อด้วย Tauri 2 (Android) ต่อ `ui/` เข้ากับ `core`
3. [ ] ส่วน native Android (Kotlin): กล้อง, เลือกรูปจาก Gallery, GPS, บันทึกลง Pictures, แชร์ทั่วไป/LINE, เปิด Google Maps
4. [ ] สำรอง/กู้คืน (เลือกโฟลเดอร์), ไอคอน/โลโก้, build APK ด้วย GitHub Actions

## ข้อควรระวัง
- package id ต้องไม่ซ้ำกับ Albummy เดิม (`com.patipan.photoalbumgps`) เพื่อติดตั้งคู่กันได้ และ **เปลี่ยนไม่ได้หลังเผยแพร่**
- keystore สำหรับเซ็นแอปต้องสำรองไว้หลายที่ ห้าม commit เข้า repo
