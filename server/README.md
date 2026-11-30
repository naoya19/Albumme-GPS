# Slip server (Synology NAS)

1. GitHub → Actions → **server** → รันให้ผ่าน แล้วไปที่ Packages → `albumme-server` → Package settings → Change visibility → **Public** (ไม่มีความลับในอิมเมจ)
2. DSM → Container Manager → Project → Create → วางไฟล์ `docker-compose.yml` ในโฟลเดอร์นี้ แล้วแก้ค่า 3 ตัวที่ environment
3. DSM → Control Panel → External Access → DDNS → ตั้งชื่อ `kozmovie.synology.me` และขอใบรับรอง Let's Encrypt ใน Security → Certificate
4. DSM → Control Panel → Login Portal → Advanced → Reverse Proxy: `https://xxx.synology.me:443` → `http://localhost:8080`
5. ที่เราเตอร์ เปิดพอร์ต 443 ไปที่ NAS
6. ทดสอบจากเน็ตมือถือ: เปิด `https://xxx.synology.me/health` ต้องขึ้น `ok`
7. บอกชื่อโดเมนให้ผม เพื่อใส่ในแอพ (`SLIP_SERVER` ใน `ui/app.js`) แล้ว build ใหม่
