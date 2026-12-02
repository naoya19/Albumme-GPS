// English UI: Thai is the source text; with ?lang=en saved, every Thai phrase shown is swapped for English.
// shortcut: phrase-by-phrase swap (not a full i18n framework); a Thai phrase missing below stays Thai - add it to D.
(function () {
  let lang = 'th';
  try { lang = localStorage.getItem('albumme_lang') || 'th'; } catch (_) {}
  window.__lang = lang;
  if (lang !== 'en') return;
  const D = {
    'เลือกโฟลเดอร์ Albumme GPS ในหน้าถัดไป แล้วกด "ใช้โฟลเดอร์นี้" และ "อนุญาต"': 'On the next screen pick the Albumme GPS folder, then tap "Use this folder" and "Allow"',
    'อนุญาตแล้ว จะลบโฟลเดอร์ว่างให้อัตโนมัติ': 'Allowed. Empty folders will be removed automatically',
    'ล้างโฟลเดอร์ว่างในแกลเลอรี': 'Clean up empty gallery folders',
    'อนุญาตครั้งเดียว เพื่อให้ลบ/เปลี่ยนชื่ออัลบั้มแล้วโฟลเดอร์ไม่ค้าง': 'Allow once so deleting/renaming an album leaves no empty folder',
    'ฝังคอมเมนต์ใต้ภาพ': 'Embed comment under photo',
    'ไทย (แตะเพื่อเปลี่ยนเป็น English)': 'English (tap to switch to ไทย)', 'ภาษา / Language': 'Language',
    'กดปุ่ม "สร้างอัลบั้มใหม่" ด้านล่างเพื่อเริ่มต้นจัดเก็บรูปพร้อมพิกัด GPS': 'Tap "New album" below to start storing photos with GPS',
    '+ สร้างอัลบั้มใหม่': '+ New album', '+ ย่อย': '+ Sub-album', 'สร้างอัลบั้มใหม่': 'New album', 'สร้างอัลบั้มย่อยใหม่': 'New sub-album',
    'ค้นหาคอมเมนต์, ที่อยู่, วันที่ (เช่น ตุลาคม, 2569)...': 'Search comments, address, date (e.g. October, 2026)...',
    'ค้นหาชื่ออัลบั้ม...': 'Search album name...', 'ค้นหารูปข้ามอัลบั้ม': 'Search photos in all albums', 'ค้นหารูป': 'Search photos',
    'ถ่ายรูปหน้างานหรือเพิ่มรูปจากคลังภาพได้ทันที': 'Take a photo or add one from your gallery',
    'ยังไม่มีรูปที่มีตำแหน่ง GPS ในอัลบั้มนี้': 'No photos with GPS in this album yet',
    'ยังไม่มีรูปภาพในอัลบั้มนี้': 'No photos in this album yet', 'ยังไม่มีอัลบั้ม': 'No albums yet',
    'พิมพ์บันทึกจุดตรวจงาน หมายเหตุ...': 'Type a note...', 'บันทึกอัตโนมัติแล้ว': 'Saved automatically',
    'รองรับไฟล์สำรองจากแอพ Albummy เก่า (เลือกโฟลเดอร์ Albummy_Backup_...)': 'Works with backups from the old Albummy app (pick the Albummy_Backup_... folder)',
    'รูปที่ถูกลบจะถูกเก็บไว้ที่นี่ 30 วันก่อนลบถาวร': 'Deleted photos are kept here for 30 days before being removed for good',
    'รูปที่ลบจะถูกลบถาวรหลัง 30 วัน': 'Deleted photos are removed for good after 30 days',
    'ลบถาวรอัตโนมัติหลัง 30 วัน': 'Auto-deleted after 30 days',
    'สำรองรูปและอัลบั้ม หรือกู้คืนจากโฟลเดอร์สำรอง': 'Back up photos and albums, or restore from a backup folder',
    'ส่งออกรูปภาพ อัลบั้ม พิกัด GPS และคอมเมนต์ทั้งหมดไปยังโฟลเดอร์สำรองบนเครื่องหรือ SD Card': 'Export all photos, albums, GPS and comments to a backup folder on the phone or SD card',
    'เปิดตำแหน่ง GPS ขณะถ่ายรูปเพื่อให้หมุดแสดงบนแผนที่': 'Turn on GPS when shooting so pins show on the map',
    'เฉพาะรูปและอัลบั้มที่ยังไม่มีในเครื่อง': 'Only photos and albums not already on this phone', 'ไม่ทับข้อมูลเดิมที่มีอยู่': 'Existing data is never overwritten',
    'อัลบั้มหลัก/ย่อยและรูปไม่จำกัด · แชร์ · ย้ายรูปข้ามอัลบั้ม · กู้คืนข้อมูลสำรอง': 'Unlimited albums, sub-albums and photos · Share · Move photos between albums · Restore backups',
    'วางรหัสเปิดใช้งานที่นี่ (รหัสเดิมจากเครื่องเก่าก็วางที่นี่)': 'Paste your activation code here (old-phone code too)',
    'มีรหัสแล้ว / กู้คืนการซื้อ / ย้ายเครื่อง': 'Have a code / Restore purchase / Move phone',
    'กู้คืนการซื้อ (เคยซื้อแล้ว)': 'Restore purchase (already bought)', 'ย้ายสิทธิ์จากเครื่องเก่า': 'Move license from old phone',
    'จ่ายแล้ว แนบสลิปเพื่อเปิดใช้งานอัตโนมัติ': 'Paid? Attach the slip to activate automatically',
    'หรือส่งสลิปพร้อม': 'Or send the slip with', 'ให้ผู้ขาย เพื่อรับรหัสเปิดใช้งาน': 'to the seller to get an activation code',
    'แสดงรหัสเปิดใช้งานของฉัน': 'Show my activation code', 'เก็บไว้ใช้ตอนติดตั้งแอพใหม่': 'Keep it for when you reinstall the app',
    'คัดลอกรหัสเปิดใช้งานแล้ว': 'Activation code copied', 'คัดลอกรหัสเปิดใช้งาน': 'Copy activation code',
    'คัดลอกรหัสเครื่องแล้ว': 'Device code copied', 'คัดลอกรหัสเครื่อง': 'Copy device code', 'รหัสเครื่อง': 'device code',
    'กดค้างที่รหัสเพื่อคัดลอก': 'Long-press the code to copy', 'จ่ายด้วย QR พร้อมเพย์': 'Pay with PromptPay QR',
    'ด้วยแอพธนาคารใดก็ได้': 'with any banking app', 'สแกนจ่าย': 'Scan to pay', 'กลับไปเลือกแผน': 'Back to plans',
    'ใช้ได้เฉพาะในแอพบนมือถือ': 'Only available in the phone app',
    'กำลังตรวจสลิป...': 'Checking slip...', 'ตรวจสลิปไม่สำเร็จ': 'Slip check failed',
    'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ ลองใหม่ หรือส่งสลิปให้ผู้ขายโดยตรง': 'Cannot reach the server. Try again or send the slip to the seller',
    'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้': 'Cannot reach the server', 'ตรวจอินเทอร์เน็ตแล้วลองใหม่': 'check your internet and try again',
    'กรุณาวางรหัสเปิดใช้งาน': 'Please paste the activation code', 'เปิดใช้งาน Premium แล้ว ขอบคุณครับ': 'Premium activated. Thank you!',
    'ย้ายสิทธิ์ไม่สำเร็จ': 'License transfer failed', 'สิทธิ์ Premium ถูกย้ายไปเครื่องอื่นแล้ว': 'Premium was moved to another phone',
    'เปิดใช้งาน': 'Activate', 'ตลอดชีพ': 'Lifetime', 'จ่ายครั้งเดียว': 'one-time payment', 'รายเดือน': 'Monthly', 'รายสัปดาห์': 'Weekly', 'รายปี': 'Yearly',
    'ใช้งานได้': 'active', 'ถึง': 'until',
    'ใช้ฟรีได้สูงสุด': 'Free plan allows up to', 'อัลบั้มหลักต่อ': 'main albums per', 'อัลบั้มย่อยต่ออัลบั้มหลัก': 'sub-albums per main album',
    'รูปต่ออัลบั้ม': 'photos per album', 'อัลบั้มหลัก': 'main albums',
    'อัลบั้มนี้อยู่นอก 3 อัลบั้มฟรี ต้องใช้ Premium จึงจะใช้ฟังก์ชันนี้ได้': 'This album is outside the 3 free albums. Premium is needed for this function',
    'เหลือที่ว่างอีก': 'Room left:', 'รูปในแผนฟรี': 'photos on the free plan',
    'บันทึกภาพพร้อมพิกัด GPS แล้ว': 'Photo saved with GPS', 'บันทึกภาพแล้ว แต่ยังไม่ได้พิกัด GPS (เปิด GPS/อนุญาตตำแหน่งแล้วลองใหม่)': 'Photo saved, but no GPS fix (turn on GPS / allow location and retry)',
    'ไม่พบรูปในโฟลเดอร์นี้ (ตรวจสิทธิ์เข้าถึงรูปภาพ)': 'No photos in this folder (check photo permission)',
    'เพิ่มรูปจาก Gallery แล้ว': 'Added photos from Gallery', 'รูปที่ไม่มีพิกัดในไฟล์จะไม่มี GPS': 'photos without GPS in the file stay without GPS',
    'กำลังนำเข้า': 'Importing', 'กำลังโหลดรูป...': 'Loading photos...', 'ไม่ระบุโฟลเดอร์': 'No folder', 'รูปจากกล้อง': 'Camera photos',
    'เลือกโฟลเดอร์': 'Choose folder', 'เลือกรูปจากเครื่อง': 'Choose photos from phone', 'เลือกแล้ว': 'Selected', 'ยังไม่ได้เลือก': 'None selected',
    'กดย้อนกลับอีกครั้งเพื่อปิดแอพ': 'Press back again to close the app',
    'กรุณากรอกชื่ออัลบั้ม': 'Please enter an album name', 'กรุณาเลือกรูปที่จะกู้คืน': 'Select photos to restore', 'กรุณาเลือกรูปที่จะลบถาวร': 'Select photos to delete for good',
    'กรุณาเลือกรูปก่อน': 'Select photos first', 'กรุณาเลือกอัลบั้มก่อน': 'Select albums first',
    'ระบุชื่ออัลบั้ม...': 'Album name...', 'เปลี่ยนชื่ออัลบั้มแล้ว': 'Album renamed', 'เปลี่ยนชื่ออัลบั้ม': 'Rename album', 'สร้างอัลบั้มเรียบร้อย': 'Album created',
    'ลบอัลบั้ม (พร้อมอัลบั้มย่อยและรูปข้างใน)': 'Delete album (with its sub-albums and photos)',
    'อัลบั้มย่อยและรูปภาพทั้งหมดภายในอัลบั้มที่เลือกจะถูกลบถาวร': 'The selected albums, their sub-albums and photos will be deleted for good',
    'รูปภาพทั้งหมดภายในอัลบั้มที่เลือกจะถูกลบถาวร': 'All photos in the selected albums will be deleted for good',
    'อัลบั้มย่อยและรูปภาพทั้งหมดภายในอัลบั้มนี้จะถูกลบไปด้วย': 'Its sub-albums and all photos will be deleted too',
    'ลบอัลบั้มเรียบร้อยแล้ว': 'Album deleted', 'เรียบร้อยแล้ว': 'done', 'ลบอัลบั้ม': 'Delete album', 'ลบรูปนี้?': 'Delete this photo?',
    'รูปจะถูกย้ายไปถังขยะ กู้คืนได้ภายใน 30 วัน': 'Photos go to the trash and can be restored within 30 days',
    'ยืนยันการลบถาวร?': 'Delete for good?', 'ยืนยันการลบ': 'Confirm delete', 'ลบถาวรเรียบร้อยแล้ว': 'Deleted for good',
    'รูปที่เลือกจำนวน': 'Selected photos:', 'รูปจะถูกลบออกจากเครื่องถาวร ไม่สามารถกู้คืนได้': 'will be deleted from the phone for good and cannot be restored',
    'ล้างถังขยะทั้งหมด?': 'Empty the whole trash?', 'รูปทั้งหมดในถังขยะจะถูกลบถาวรทันทีและไม่สามารถย้อนกลับได้': 'Everything in the trash will be deleted immediately and cannot be undone',
    'ล้างถังขยะแล้ว': 'Trash emptied', 'ล้างทั้งหมด': 'Empty all', 'ย้ายรูปไปถังขยะแล้ว': 'Photo moved to trash', 'รูปไปถังขยะแล้ว': 'photos moved to trash',
    'ไม่มีรูปในอัลบั้มสำหรับแชร์': 'No photos to share', 'แชร์เข้า LINE': 'Share to LINE', 'เลือกรูปแบบการส่งข้อมูลเข้าห้องแชท LINE': 'Choose what to send to the LINE chat',
    'ส่งเฉพาะรูปภาพ': 'Send photos only', 'ส่งคอมเมนต์ + ตำแหน่ง': 'Send comment + location', 'แชร์รูป คอมเมนต์ และตำแหน่ง': 'Share photo, comment and location',
    'ไม่มีข้อมูลตำแหน่ง GPS สำหรับรูปนี้': 'No GPS data for this photo', 'ไม่มีข้อมูล GPS': 'No GPS data',
    'รูปนี้ยังไม่มีคอมเมนต์และตำแหน่ง GPS': 'This photo has no comment or GPS yet',
    'ฟีเจอร์แชร์ใช้ได้เฉพาะในแอพบนมือถือ': 'Sharing only works in the phone app', 'กำลังบันทึก...': 'Saving...',
    'ไม่ได้รับอนุญาตเข้าถึง': 'Permission denied for', 'กรุณาเปิดสิทธิ์': 'Please allow', 'ในการตั้งค่าของแอป Android เพื่อใช้งานฟีเจอร์นี้': 'in the Android app settings to use this feature',
    'ไปที่ตั้งค่า': 'Open settings', 'เปิดหน้าตั้งค่าสิทธิ์ของแอป': 'Opening app permission settings',
    'กำลังสำรองรูป': 'Backing up photos', 'กำลังอ่านไฟล์สำรอง': 'Reading backup', 'กำลังเตรียมสำรอง': 'Preparing backup', 'กำลังเตรียมข้อมูล...': 'Preparing...',
    'กำลังกู้คืนรูปใหม่': 'Restoring new photos', 'กำลังกู้คืน': 'Restoring', 'กู้คืนจากโฟลเดอร์สำรอง': 'Restore from backup folder',
    'สำรองข้อมูลตอนนี้': 'Back up now', 'สำรองข้อมูลในเครื่อง': 'Local backup', 'สำรองและกู้คืนข้อมูล': 'Backup & restore', 'สำรอง / กู้คืนข้อมูล': 'Backup / Restore',
    'สำรองข้อมูลใช้ได้เฉพาะในแอพบนมือถือ': 'Backup only works in the phone app', 'กู้คืนข้อมูลใช้ได้เฉพาะในแอพบนมือถือ': 'Restore only works in the phone app',
    'การกู้คืนข้อมูลสำรองใช้ได้เฉพาะ Premium': 'Restoring backups is Premium only', 'การกู้คืนใช้ได้เฉพาะ Premium': 'Restoring is Premium only',
    'ไฟล์สำรองนี้ไม่ใช่รูปแบบที่รองรับ': 'This backup is not a supported format', 'กู้คืนไม่สำเร็จ': 'Restore failed',
    'กู้คืนสำเร็จ: เพิ่มอัลบั้ม': 'Restore done: added albums', 'รูปใหม่': 'new photos', 'มีอยู่แล้ว': 'already had', 'ไม่มีไฟล์รูป': 'no image file',
    'ในไฟล์สำรองมี': 'In backup:', 'พบไฟล์รูป': 'image files found', 'ไฟล์': 'files', 'ระบบจะ': 'The app will', 'รูปเรียบร้อย ไปที่โฟลเดอร์': 'photos saved to folder', 'สำรองไม่ได้': 'failed',
    'สำรองข้อมูลครบ': 'Backup complete', 'รายการเรียบร้อยแล้ว': 'items', 'สำรอง': 'Backed up', 'กู้คืนสำเร็จ': 'Restore done',
    'เสร็จสมบูรณ์': 'Done', 'ไม่สำเร็จ': 'Failed', 'ข้ามรายการที่มีอยู่แล้ว': 'skipped existing', 'ข้าม': 'skipped', 'รูปที่อ่านไม่ได้': 'unreadable photos',
    'ตรวจสอบอัปเดตไม่ได้ (ไม่มีอินเทอร์เน็ตหรือเชื่อมต่อ GitHub ไม่ได้)': 'Cannot check for updates (no internet or GitHub unreachable)',
    'มีเวอร์ชันใหม่': 'New version', 'กดเพื่อดาวน์โหลดและติดตั้ง': 'tap to download and install', 'เป็นรุ่นล่าสุดแล้ว': 'You are on the latest version',
    'ตรวจสอบอัปเดต': 'Check for updates', 'กำลังตรวจสอบ...': 'Checking...', 'build ไม่ทราบ (เปิดนอกแอพ)': 'build unknown (opened outside the app)',
    'เวอร์ชันของแอพและการอัปเดต': 'App version and updates', 'เกี่ยวกับ': 'About',
    'ธีมมืด (แตะเพื่อสลับเป็นสว่าง)': 'Dark theme (tap for light)', 'ธีมสว่าง (แตะเพื่อสลับเป็นมืด)': 'Light theme (tap for dark)', 'สลับสว่าง / มืด': 'Switch light / dark', 'ธีม': 'Theme',
    'อัปเกรดเป็น Premium': 'Upgrade to Premium', 'จัดการอัลบั้ม': 'Manage album', 'ดูรูปเต็มจอ': 'Full-screen photo', 'ดูรูปนี้': 'View photo',
    'คอมเมนต์': 'Comment', 'ชื่ออัลบั้ม': 'Album name', 'ตั้งค่า': 'Settings', 'ถังขยะว่างเปล่า': 'Trash is empty', 'ถังขยะ': 'Trash', 'ถ่ายรูป': 'Take photo',
    'ทั้งหมด': 'All', 'ผลการค้นหา': 'Results', 'พบ': 'Found', 'ย้อนกลับ': 'Back', 'ย้ายรูปไปยังอัลบั้ม': 'Move photos to album', 'รูปไปยังอัลบั้ม': 'photos to album',
    'ไม่ทราบอัลบั้ม': 'Unknown album', 'ย้าย': 'Move', 'ลบถาวร': 'Delete for good', 'ลบ': 'Delete', 'แชร์ทั้งอัลบั้ม': 'Share whole album', 'แชร์': 'Share',
    'แผนที่ภาพรวมอัลบั้ม': 'Album overview map', 'แผนที่ภาพรวม': 'Overview map', 'แสดงหมุดพิกัดทั้งหมด': 'Show all pins', 'จุดพิกัด': 'pins',
    'รูปภาพในอัลบั้มนี้': 'Photos in this album', 'รูปในอัลบั้มนี้': 'photos in this album', 'รูปในถังขยะ': 'photos in trash', 'อัลบั้มย่อย': 'Sub-albums', 'อัลบั้มของฉัน': 'My albums',
    'อัลบั้มใหม่ (ยังไม่มีรูป)': 'New album (no photos)', 'อัลบั้ม': 'albums', 'เลือกทั้งหมด': 'Select all', 'เลือก LINE ที่ต้องการ': 'Choose LINE', 'เลือก': 'Select',
    'เพิ่มรูป': 'Add photos', 'เพิ่ม': 'Add', 'ยกเลิก': 'Cancel', 'ปิด': 'Close', 'บันทึก': 'Save', 'สร้าง': 'Create', 'กลับ': 'Back', 'กู้คืน': 'Restore', 'รูปเรียบร้อยแล้ว': 'photos',
    'ถ่ายเมื่อ': 'Taken', 'เวลา': 'at', 'ไม่มีรูป': 'no photos', 'รูป': 'photos', 'น.': '', 'ย่อย': 'sub',
    'ม.ค.': 'Jan', 'ก.พ.': 'Feb', 'มี.ค.': 'Mar', 'เม.ย.': 'Apr', 'พ.ค.': 'May', 'มิ.ย.': 'Jun', 'ก.ค.': 'Jul', 'ส.ค.': 'Aug', 'ก.ย.': 'Sep', 'ต.ค.': 'Oct', 'พ.ย.': 'Nov', 'ธ.ค.': 'Dec',
    'มกราคม': 'January', 'กุมภาพันธ์': 'February', 'มีนาคม': 'March', 'เมษายน': 'April', 'พฤษภาคม': 'May', 'มิถุนายน': 'June', 'กรกฎาคม': 'July', 'สิงหาคม': 'August',
    'กันยายน': 'September', 'ตุลาคม': 'October', 'พฤศจิกายน': 'November', 'ธันวาคม': 'December', 'วัน': 'days', 'ครั้ง': 'x'
  };
  const keys = Object.keys(D).sort((a, b) => b.length - a.length);
  const TH = /[฀-๿]/;
  function tr(s) {
    if (!TH.test(s)) return s;
    for (const k of keys) if (s.includes(k)) s = s.split(k).join(D[k]);
    return s.replace(/\b25(\d\d)\b/g, (m) => String(parseInt(m) - 543)).replace(/\b1 photos\b/g, '1 photo'); // Buddhist year -> Gregorian
  }
  const ATTRS = ['placeholder', 'title', 'aria-label'];
  function walk(n) {
    if (n.nodeType === 3 && n.parentElement && n.parentElement.closest('[translate=no]')) return;
    if (n.nodeType === 1 && n.getAttribute('translate') === 'no') return;
    if (n.nodeType === 3) { const t = tr(n.nodeValue); if (t !== n.nodeValue) n.nodeValue = t; return; }
    if (n.nodeType !== 1 || n.tagName === 'SCRIPT' || n.tagName === 'STYLE') return;
    for (const a of ATTRS) if (n.hasAttribute(a)) { const v = n.getAttribute(a), t = tr(v); if (t !== v) n.setAttribute(a, t); }
    n.childNodes.forEach(walk);
  }
  document.documentElement.lang = 'en';
  new MutationObserver((ms) => {
    for (const m of ms) {
      if (m.type === 'childList') m.addedNodes.forEach(walk);
      else if (m.type === 'characterData') walk(m.target);
      else walk(m.target);
    }
  }).observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  document.addEventListener('DOMContentLoaded', () => walk(document.body));
})();
