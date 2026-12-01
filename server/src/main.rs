//! Slip-redeem server for the NAS. The app uploads a PromptPay slip; Thunder's API confirms it
//! with the bank; if amount, receiver, age and uniqueness check out, we sign a license for that device.
use albumme_core::{issue, issue_until, plan, public_key, token_parts, unb64, verify};
use axum::{extract::{DefaultBodyLimit, Multipart, State}, http::StatusCode, routing::{get, post}, Json, Router};
use serde_json::{json, Value};
use std::{collections::HashMap, path::PathBuf, sync::{Arc, Mutex}, time::{Duration, Instant}};
use tower_http::cors::CorsLayer;

const THUNDER: &str = "https://api.thunder.in.th/v2/verify/bank"; // override with THUNDER_URL (tests)
const MAX_SLIP_AGE_HOURS: i64 = 24;
const PER_DEVICE_PER_HOUR: usize = 5;
const ALL_PER_HOUR: usize = 40;
const TRANSFERS_PER_MONTH: usize = 2;

struct Cfg {
    thunder_key: String,
    thunder_url: String,
    seed: [u8; 32],
    receiver_name: String, // substring of the receiver's Thai/English name on the slip
    dir: PathBuf,
}

#[derive(Default)]
struct Mem {
    attempts: HashMap<String, Vec<Instant>>,
    redeemed: HashMap<String, Value>, // transRef -> {device, plan, code}
}

type Shared = Arc<(Cfg, Mutex<Mem>)>;

/// Why a slip is accepted or not. `now_ms` and the plan price are inputs so this is testable offline.
fn check_slip(resp: &Value, price: u32, receiver_name: &str, now_ms: i64) -> Result<(String, f64), String> {
    let d = resp.get("data").ok_or("ตรวจสลิปไม่ได้")?;
    let slip = d.get("rawSlip").ok_or("ตรวจสลิปไม่ได้")?;
    let trans = slip["transRef"].as_str().ok_or("อ่านเลขอ้างอิงสลิปไม่ได้")?.to_string();
    let amount = d["amountInSlip"].as_f64().or_else(|| slip["amount"]["amount"].as_f64()).ok_or("อ่านยอดเงินไม่ได้")?;
    if amount + 0.001 < price as f64 {
        return Err(format!("ยอดในสลิป {amount:.2} บาท น้อยกว่าราคาแผน {price} บาท"));
    }
    let acc = &slip["receiver"]["account"]["name"];
    let name = format!("{} {}", acc["th"].as_str().unwrap_or(""), acc["en"].as_str().unwrap_or(""));
    if !name.contains(receiver_name) {
        return Err("สลิปนี้ไม่ได้โอนเข้าบัญชีผู้ขาย".into());
    }
    let when = chrono::DateTime::parse_from_rfc3339(slip["date"].as_str().unwrap_or("")).map_err(|_| "อ่านวันที่สลิปไม่ได้")?;
    let age_ms = now_ms - when.timestamp_millis();
    if age_ms > MAX_SLIP_AGE_HOURS * 3_600_000 || age_ms < -300_000 {
        return Err("สลิปเก่าเกินไป (ต้องโอนภายใน 24 ชั่วโมง)".into());
    }
    Ok((trans, amount))
}

fn now_ms() -> i64 {
    chrono::Utc::now().timestamp_millis()
}

fn err(status: u16, msg: &str) -> (StatusCode, Json<Value>) {
    (StatusCode::from_u16(status).unwrap(), Json(json!({ "error": msg })))
}

fn rate_ok(mem: &mut Mem, device: &str) -> bool {
    let cut = Instant::now() - Duration::from_secs(3600);
    let all: usize = mem.attempts.values().map(|v| v.iter().filter(|t| **t > cut).count()).sum();
    let mine = mem.attempts.entry(device.to_string()).or_default();
    mine.retain(|t| *t > cut);
    if mine.len() >= PER_DEVICE_PER_HOUR || all >= ALL_PER_HOUR {
        return false;
    }
    mine.push(Instant::now());
    true
}

async fn redeem(State(st): State<Shared>, mut mp: Multipart) -> Result<Json<Value>, (StatusCode, Json<Value>)> {
    let (mut plan_id, mut device, mut image) = (String::new(), String::new(), Vec::new());
    while let Some(f) = mp.next_field().await.map_err(|_| err(400, "ข้อมูลไม่ถูกต้อง"))? {
        let name = f.name().unwrap_or("").to_string();
        let bytes = f.bytes().await.map_err(|_| err(400, "อ่านไฟล์ไม่ได้ (ใหญ่เกินไป?)"))?;
        match name.as_str() {
            "plan" => plan_id = String::from_utf8_lossy(&bytes).trim().to_string(),
            "device" => device = String::from_utf8_lossy(&bytes).trim().to_uppercase(),
            "image" => image = bytes.to_vec(),
            _ => {}
        }
    }
    let p = plan(&plan_id).ok_or_else(|| err(400, "ไม่พบแผนนี้"))?;
    if device.len() < 4 || device.len() > 40 || !device.chars().all(|c| c.is_ascii_alphanumeric() || c == '-') || image.is_empty() {
        return Err(err(400, "ข้อมูลไม่ครบ"));
    }
    let (cfg, mem) = (&st.0, &st.1);
    if !rate_ok(&mut mem.lock().unwrap(), &device) {
        return Err(err(429, "ลองบ่อยเกินไป กรุณารอสักครู่แล้วลองใหม่"));
    }

    let form = reqwest::multipart::Form::new()
        .part("image", reqwest::multipart::Part::bytes(image).file_name("slip.jpg"))
        .text("checkDuplicate", "false"); // duplicates are handled here, so a retry after a dropped connection still works
    let resp = reqwest::Client::new().post(&cfg.thunder_url).bearer_auth(&cfg.thunder_key).multipart(form).send().await
        .map_err(|_| err(502, "เชื่อมต่อบริการตรวจสลิปไม่ได้ ลองใหม่อีกครั้ง"))?;
    let status = resp.status();
    let body: Value = resp.json().await.map_err(|_| err(502, "บริการตรวจสลิปตอบกลับผิดปกติ"))?;
    if !status.is_success() {
        eprintln!("thunder {status}: {body}");
        return Err(match body["error"]["code"].as_str() {
            Some("SLIP_NOT_FOUND") => err(422, "ตรวจไม่พบสลิปนี้ ใช้รูปสลิปที่ชัดเจนและเห็น QR ครบ"),
            Some("QUOTA_EXCEEDED") => err(503, "ระบบตรวจสลิปเต็มชั่วคราว กรุณาติดต่อผู้ขาย"),
            _ => err(502, "ตรวจสลิปไม่สำเร็จ"),
        });
    }
    eprintln!("slip ok for {device}: {}", body["data"]["rawSlip"]["receiver"]["account"]["name"]);
    let (trans, amount) = check_slip(&body, p.baht, &cfg.receiver_name, now_ms()).map_err(|m| { eprintln!("rejected: {m}"); err(422, &m) })?;

    let (code, saved) = {
        let mut m = mem.lock().unwrap();
        if let Some(prev) = m.redeemed.get(&trans) {
            // same slip, same device and plan: hand the same code back (retry); anything else is reuse
            return if prev["device"] == device && prev["plan"] == p.id {
                Ok(Json(json!({ "code": prev["code"] })))
            } else {
                Err(err(409, "สลิปนี้ถูกใช้ไปแล้ว"))
            };
        }
        let code = issue(&cfg.seed, p.id, &device, now_ms()).map_err(|_| err(500, "ออกรหัสไม่สำเร็จ"))?;
        m.redeemed.insert(trans.clone(), json!({ "device": device, "plan": p.id, "code": code, "root": device, "amount": amount, "at": now_ms() }));
        (code, serde_json::to_string_pretty(&m.redeemed).unwrap_or_default())
    };
    let _ = tokio::fs::write(cfg.dir.join("redeemed.json"), saved).await; // survives restarts, so slips stay single-use
    Ok(Json(json!({ "code": code })))
}

/// Longest-lasting still-valid code this server ever issued for `device` (None if there is none).
fn best_code(redeemed: &HashMap<String, Value>, device: &str, now_ms: i64, keys: &[[u8; 32]]) -> Option<String> {
    redeemed.values()
        .filter(|r| r["device"] == device)
        .filter_map(|r| r["code"].as_str())
        .filter_map(|c| verify(c, device, now_ms, keys).ok().map(|until| (until, c)))
        .max_by_key(|(until, _)| *until)
        .map(|(_, c)| c.to_string())
}

/// Moves a still-valid license to a new device with the same expiry. Returns (new code, is_new).
/// Limit: 2 moves per 30 days per original purchase, so a code cannot be passed around.
fn transfer_code(redeemed: &mut HashMap<String, Value>, seed: &[u8; 32], new_dev: &str, old_code: &str, now_ms: i64) -> Result<String, (u16, String)> {
    let bad = || (400u16, "รหัสเดิมไม่ถูกต้อง".to_string());
    let (plan_id, old_dev) = token_parts(old_code).ok_or_else(bad)?;
    let until = verify(old_code, &old_dev, now_ms, &[public_key(seed)]).map_err(|_| (422, "รหัสเดิมไม่ถูกต้องหรือหมดอายุแล้ว".to_string()))?;
    if old_dev.eq_ignore_ascii_case(new_dev) {
        return Err((400, "รหัสนี้เป็นของเครื่องนี้อยู่แล้ว".into()));
    }
    let key = format!("transfer:{}:{new_dev}:{until}", old_dev.to_uppercase());
    if let Some(prev) = redeemed.get_mut(&key) { // a retry gets the same code back and is not counted twice
        prev["at"] = json!(now_ms); // moving back to this device again later must count as the newest move
        return Ok(prev["code"].as_str().unwrap_or_default().to_string());
    }
    let clean: String = old_code.split_whitespace().collect();
    let root = redeemed.values().find(|r| r["code"] == clean.as_str()).and_then(|r| r["root"].as_str().or(r["device"].as_str())).unwrap_or(&old_dev).to_uppercase();
    let month_ago = now_ms - 30 * 86_400_000;
    let used = redeemed.values().filter(|r| r["from"].is_string() && r["root"] == root.as_str() && r["at"].as_i64().unwrap_or(0) > month_ago).count();
    if used >= TRANSFERS_PER_MONTH {
        return Err((429, "ย้ายเครื่องได้ไม่เกิน 2 ครั้งต่อเดือน กรุณาติดต่อผู้ขาย".into()));
    }
    let code = issue_until(seed, &plan_id, new_dev, until).map_err(|_| (500, "ออกรหัสไม่สำเร็จ".to_string()))?;
    redeemed.insert(key, json!({ "device": new_dev, "plan": plan_id, "code": code, "root": root, "from": old_dev, "at": now_ms }));
    Ok(code)
}

/// True when the license of `device` was moved to another device and not moved back since.
fn is_revoked(redeemed: &HashMap<String, Value>, device: &str) -> bool {
    let at = |r: &&Value| r["at"].as_i64().unwrap_or(0);
    let moves = || redeemed.values().filter(|r| r["from"].is_string());
    let out = moves().filter(|r| r["from"].as_str().is_some_and(|f| f.eq_ignore_ascii_case(device))).map(|r| at(&r)).max();
    let back = moves().filter(|r| r["device"].as_str().is_some_and(|d| d.eq_ignore_ascii_case(device))).map(|r| at(&r)).max();
    out.is_some_and(|o| o >= back.unwrap_or(0))
}

/// The app asks at startup whether its code is still the active one for its device.
async fn check(State(st): State<Shared>, mut mp: Multipart) -> Result<Json<Value>, (StatusCode, Json<Value>)> {
    let mut code = String::new();
    while let Some(f) = mp.next_field().await.map_err(|_| err(400, "ข้อมูลไม่ถูกต้อง"))? {
        if f.name() == Some("code") {
            code = String::from_utf8_lossy(&f.bytes().await.map_err(|_| err(400, "ข้อมูลไม่ถูกต้อง"))?).trim().to_string();
        }
    }
    let (_, device) = token_parts(&code).ok_or_else(|| err(400, "รหัสไม่ถูกต้อง"))?;
    let revoked = is_revoked(&st.1.lock().unwrap().redeemed, &device);
    Ok(Json(json!({ "revoked": revoked })))
}

async fn transfer(State(st): State<Shared>, mut mp: Multipart) -> Result<Json<Value>, (StatusCode, Json<Value>)> {
    let (mut device, mut code) = (String::new(), String::new());
    while let Some(f) = mp.next_field().await.map_err(|_| err(400, "ข้อมูลไม่ถูกต้อง"))? {
        let name = f.name().unwrap_or("").to_string();
        let v = String::from_utf8_lossy(&f.bytes().await.map_err(|_| err(400, "ข้อมูลไม่ถูกต้อง"))?).trim().to_string();
        match name.as_str() { "device" => device = v.to_uppercase(), "code" => code = v, _ => {} }
    }
    if device.len() < 4 || device.len() > 40 || !device.chars().all(|c| c.is_ascii_alphanumeric() || c == '-') || code.is_empty() {
        return Err(err(400, "ข้อมูลไม่ครบ"));
    }
    let (cfg, mem) = (&st.0, &st.1);
    let (code, saved) = {
        let mut m = mem.lock().unwrap();
        if !rate_ok(&mut m, &device) {
            return Err(err(429, "ลองบ่อยเกินไป กรุณารอสักครู่แล้วลองใหม่"));
        }
        let code = transfer_code(&mut m.redeemed, &cfg.seed, &device, &code, now_ms()).map_err(|(s, msg)| err(s, &msg))?;
        (code, serde_json::to_string_pretty(&m.redeemed).unwrap_or_default())
    };
    let _ = tokio::fs::write(cfg.dir.join("redeemed.json"), saved).await;
    Ok(Json(json!({ "code": code })))
}

/// "Restore purchase": a reinstalled app asks for the code already bought for its device.
/// Safe to answer: a code only unlocks the device it was issued for.
async fn restore(State(st): State<Shared>, mut mp: Multipart) -> Result<Json<Value>, (StatusCode, Json<Value>)> {
    let mut device = String::new();
    while let Some(f) = mp.next_field().await.map_err(|_| err(400, "ข้อมูลไม่ถูกต้อง"))? {
        if f.name() == Some("device") {
            device = String::from_utf8_lossy(&f.bytes().await.map_err(|_| err(400, "ข้อมูลไม่ถูกต้อง"))?).trim().to_uppercase();
        }
    }
    if device.len() < 4 || device.len() > 40 {
        return Err(err(400, "ข้อมูลไม่ครบ"));
    }
    let (cfg, mem) = (&st.0, &st.1);
    let mut m = mem.lock().unwrap();
    if !rate_ok(&mut m, &device) {
        return Err(err(429, "ลองบ่อยเกินไป กรุณารอสักครู่แล้วลองใหม่"));
    }
    best_code(&m.redeemed, &device, now_ms(), &[public_key(&cfg.seed)])
        .map(|code| Json(json!({ "code": code })))
        .ok_or_else(|| err(404, "ไม่พบการซื้อที่ยังไม่หมดอายุของเครื่องนี้"))
}

#[tokio::main]
async fn main() {
    let env = |k: &str| std::env::var(k).unwrap_or_else(|_| panic!("missing env {k}"));
    let seed: [u8; 32] = unb64(&env("LICENSE_PRIVATE_KEY")).and_then(|v| v.try_into().ok()).expect("LICENSE_PRIVATE_KEY must be base64url of 32 bytes");
    let dir = PathBuf::from(std::env::var("DATA_DIR").unwrap_or_else(|_| "/data".into()));
    let redeemed = std::fs::read_to_string(dir.join("redeemed.json")).ok().and_then(|t| serde_json::from_str(&t).ok()).unwrap_or_default();
    let cfg = Cfg { thunder_key: env("THUNDER_API_KEY"), thunder_url: std::env::var("THUNDER_URL").unwrap_or_else(|_| THUNDER.into()), seed, receiver_name: env("RECEIVER_NAME"), dir };
    let st: Shared = Arc::new((cfg, Mutex::new(Mem { redeemed, ..Default::default() })));
    let app = Router::new()
        .route("/health", get(|| async { "ok" }))
        .route("/time", get(|| async { Json(json!({ "now": now_ms() })) })) // the app's clock check
        .route("/redeem", post(redeem))
        .route("/restore", post(restore))
        .route("/transfer", post(transfer))
        .route("/check", post(check))
        .layer(DefaultBodyLimit::max(6 * 1024 * 1024))
        .layer(CorsLayer::permissive())
        .with_state(st);
    let port = std::env::var("PORT").unwrap_or_else(|_| "8080".into());
    let l = tokio::net::TcpListener::bind(format!("0.0.0.0:{port}")).await.unwrap();
    eprintln!("albumme-server on :{port}");
    axum::serve(l, app).await.unwrap();
}

#[cfg(test)]
mod tests {
    use super::*;
    const NOW: i64 = 1_800_000_000_000;

    fn slip(amount: f64, name: &str, date_ms: i64) -> Value {
        let date = chrono::DateTime::from_timestamp_millis(date_ms).unwrap().to_rfc3339();
        json!({"success": true, "data": {"amountInSlip": amount, "rawSlip": {"transRef": "REF1", "date": date,
            "receiver": {"account": {"name": {"th": name}}}}}})
    }

    #[test]
    fn accepts_a_good_slip_and_rejects_bad_ones() {
        assert_eq!(check_slip(&slip(33.0, "นาย ปฏิภาณ ค", NOW - 60_000), 33, "ปฏิภาณ", NOW).unwrap().0, "REF1");
        assert!(check_slip(&slip(1365.0, "นาย ปฏิภาณ ค", NOW), 33, "ปฏิภาณ", NOW).is_ok(), "paying more is fine");
        assert!(check_slip(&slip(30.0, "นาย ปฏิภาณ ค", NOW), 33, "ปฏิภาณ", NOW).unwrap_err().contains("น้อยกว่า"));
        assert!(check_slip(&slip(33.0, "นาย สมชาย ใจดี", NOW), 33, "ปฏิภาณ", NOW).unwrap_err().contains("บัญชีผู้ขาย"));
        assert!(check_slip(&slip(33.0, "นาย ปฏิภาณ ค", NOW - 25 * 3_600_000), 33, "ปฏิภาณ", NOW).unwrap_err().contains("เก่า"));
        assert!(check_slip(&json!({"data": {}}), 33, "x", NOW).is_err());
    }

    #[test]
    fn restore_picks_the_longest_valid_code_for_the_device_only() {
        let seed = [3u8; 32];
        let keys = [public_key(&seed)];
        let mut r = HashMap::new();
        for (i, (plan_id, dev)) in [("premium_14d", "DEV1"), ("premium_365d", "DEV1"), ("premium_lifetime", "DEV2")].iter().enumerate() {
            r.insert(format!("r{i}"), json!({"device": dev, "code": issue(&seed, plan_id, dev, NOW).unwrap()}));
        }
        let best = best_code(&r, "DEV1", NOW + 1000, &keys).unwrap();
        assert_eq!(verify(&best, "DEV1", NOW + 1000, &keys).unwrap(), NOW + 365 * 86_400_000);
        assert!(best_code(&r, "DEV1", NOW + 400 * 86_400_000, &keys).is_none(), "expired codes are not handed out");
        assert!(best_code(&r, "DEV3", NOW, &keys).is_none());
    }

    #[test]
    fn transfer_keeps_expiry_and_is_limited_per_purchase() {
        let seed = [3u8; 32];
        let keys = [public_key(&seed)];
        let mut r = HashMap::new();
        let old = issue(&seed, "premium_30d", "DEV1", NOW).unwrap();
        r.insert("slip".to_string(), json!({"device": "DEV1", "plan": "premium_30d", "code": old, "root": "DEV1", "at": NOW}));
        let c1 = transfer_code(&mut r, &seed, "DEV2", &old, NOW + 1000).unwrap();
        assert_eq!(verify(&c1, "DEV2", NOW + 1000, &keys).unwrap(), NOW + 30 * 86_400_000, "same expiry");
        assert_eq!(transfer_code(&mut r, &seed, "DEV2", &old, NOW + 2000).unwrap(), c1, "retry returns the same code");
        // moving on from DEV2 still counts against the original purchase
        transfer_code(&mut r, &seed, "DEV3", &c1, NOW + 3000).unwrap();
        assert_eq!(transfer_code(&mut r, &seed, "DEV4", &old, NOW + 4000).unwrap_err().0, 429);
        assert_eq!(transfer_code(&mut r, &seed, "DEV4", &old, NOW + 31 * 86_400_000).unwrap_err().0, 422, "expired code");
        assert_eq!(transfer_code(&mut r, &seed, "DEV1", &old, NOW + 5000).unwrap_err().0, 400);
        assert!(transfer_code(&mut r, &seed, "DEV5", "junk", NOW).is_err());
        assert!(best_code(&r, "DEV3", NOW + 5000, &keys).is_some(), "restore finds the moved license");
        assert!(is_revoked(&r, "DEV1") && is_revoked(&r, "DEV2"), "old devices lose the license");
        assert!(!is_revoked(&r, "DEV3") && !is_revoked(&r, "NEW"), "current device and strangers are fine");
        // moving back to DEV1 later makes it the active one again (and DEV3 the stale one)
        transfer_code(&mut r, &seed, "DEV1", &c1, NOW + 6000).unwrap_err(); // limit hit: back-moves count too
        let mut r2 = HashMap::new();
        r2.insert("s".to_string(), json!({"device": "DEV1", "code": old, "root": "DEV1", "at": NOW}));
        let b = transfer_code(&mut r2, &seed, "DEV2", &old, NOW + 1000).unwrap();
        transfer_code(&mut r2, &seed, "DEV1", &b, NOW + 2000).unwrap();
        assert!(!is_revoked(&r2, "DEV1") && is_revoked(&r2, "DEV2"));
    }

    #[test]
    fn rate_limit_per_device() {
        let mut m = Mem::default();
        for _ in 0..PER_DEVICE_PER_HOUR { assert!(rate_ok(&mut m, "AAAA")); }
        assert!(!rate_ok(&mut m, "AAAA"));
        assert!(rate_ok(&mut m, "BBBB"));
    }
}
