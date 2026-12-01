//! Selling outside Google Play: plan table, PromptPay QR (Thai QR / EMVCo) and signed licenses.
use crate::model::Error;
use base64::{engine::general_purpose::URL_SAFE_NO_PAD as B64, Engine};
use ed25519_dalek::{Signature, Signer, SigningKey, Verifier, VerifyingKey};

pub const FOREVER_MS: i64 = 4_102_444_800_000; // year 2100 = lifetime

pub struct Plan {
    pub id: &'static str,
    pub days: i64, // 0 = lifetime
    pub baht: u32,
}

pub const PLANS: [Plan; 4] = [
    Plan { id: "premium_14d", days: 14, baht: 33 },
    Plan { id: "premium_30d", days: 30, baht: 60 },
    Plan { id: "premium_365d", days: 365, baht: 599 },
    Plan { id: "premium_lifetime", days: 0, baht: 1365 },
];

pub fn plan(id: &str) -> Option<&'static Plan> {
    PLANS.iter().find(|p| p.id == id)
}

// ---------- PromptPay ----------
fn tlv(tag: &str, v: &str) -> String {
    format!("{tag}{:02}{v}", v.len())
}

fn crc16(s: &str) -> u16 {
    let mut crc = 0xFFFFu16;
    for b in s.bytes() {
        crc ^= (b as u16) << 8;
        for _ in 0..8 {
            crc = if crc & 0x8000 != 0 { (crc << 1) ^ 0x1021 } else { crc << 1 };
        }
    }
    crc
}

/// Thai QR payload paying a PromptPay mobile number (e.g. "0990043515") a fixed amount in baht.
pub fn promptpay_payload(phone: &str, baht: u32) -> Result<String, Error> {
    let digits: String = phone.chars().filter(char::is_ascii_digit).collect();
    if digits.len() != 10 || !digits.starts_with('0') {
        return Err(Error::BadPhone);
    }
    let target = format!("0066{}", &digits[1..]);
    let merchant = tlv("00", "A000000677010111") + &tlv("01", &target);
    let body = tlv("00", "01") + &tlv("01", "12") + &tlv("29", &merchant) + &tlv("58", "TH") + &tlv("53", "764")
        + &tlv("54", &format!("{baht}.00")) + "6304";
    Ok(format!("{body}{:04X}", crc16(&body)))
}

pub fn qr_svg(payload: &str) -> Result<String, Error> {
    let code = qrcode::QrCode::new(payload.as_bytes()).map_err(|_| Error::BadPhone)?;
    Ok(code.render::<qrcode::render::svg::Color>().min_dimensions(240, 240).quiet_zone(true).build())
}

// ---------- licenses ----------
// token = base64url("albumme1|plan|device|untilMs") "." base64url(ed25519 signature of that text)
/// Signs a license for `device`. The rental starts now; lifetime never expires.
pub fn issue(seed: &[u8; 32], plan_id: &str, device: &str, now_ms: i64) -> Result<String, Error> {
    let p = plan(plan_id).ok_or(Error::BadLicense)?;
    let until = if p.days == 0 { FOREVER_MS } else { now_ms + p.days * 86_400_000 };
    issue_until(seed, plan_id, device, until)
}

/// Like `issue` but with an explicit expiry (used to move a license to a new device).
pub fn issue_until(seed: &[u8; 32], plan_id: &str, device: &str, until: i64) -> Result<String, Error> {
    let p = plan(plan_id).ok_or(Error::BadLicense)?;
    let device = device.trim().to_uppercase();
    let payload = format!("albumme1|{}|{device}|{until}", p.id);
    let sig = SigningKey::from_bytes(seed).sign(payload.as_bytes());
    Ok(format!("{}.{}", B64.encode(payload), B64.encode(sig.to_bytes())))
}

/// (plan, device) written in a token, WITHOUT checking its signature: call `verify` before trusting it.
pub fn token_parts(token: &str) -> Option<(String, String)> {
    let token: String = token.split_whitespace().collect();
    let text = String::from_utf8(B64.decode(token.split_once('.')?.0).ok()?).ok()?;
    let f: Vec<&str> = text.split('|').collect();
    (f.len() == 4).then(|| (f[1].to_string(), f[2].to_string()))
}

/// Checks signature (against any trusted key), device and expiry. Returns the expiry in ms.
pub fn verify(token: &str, device: &str, now_ms: i64, keys: &[[u8; 32]]) -> Result<i64, Error> {
    let token: String = token.split_whitespace().collect(); // pasted codes may be wrapped
    let (p, s) = token.split_once('.').ok_or(Error::BadLicense)?;
    let payload = B64.decode(p).map_err(|_| Error::BadLicense)?;
    let sig: [u8; 64] = B64.decode(s).map_err(|_| Error::BadLicense)?.try_into().map_err(|_| Error::BadLicense)?;
    let sig = Signature::from_bytes(&sig);
    let signed = keys.iter().any(|k| VerifyingKey::from_bytes(k).map(|vk| vk.verify(&payload, &sig).is_ok()).unwrap_or(false));
    if !signed {
        return Err(Error::BadLicense);
    }
    let text = String::from_utf8(payload).map_err(|_| Error::BadLicense)?;
    let f: Vec<&str> = text.split('|').collect();
    if f.len() != 4 || f[0] != "albumme1" || !f[2].eq_ignore_ascii_case(device.trim()) {
        return Err(Error::BadLicense);
    }
    let until: i64 = f[3].parse().map_err(|_| Error::BadLicense)?;
    if until <= now_ms {
        return Err(Error::LicenseExpired);
    }
    Ok(until)
}

pub fn public_key(seed: &[u8; 32]) -> [u8; 32] {
    SigningKey::from_bytes(seed).verifying_key().to_bytes()
}

pub fn b64(bytes: &[u8]) -> String {
    B64.encode(bytes)
}

pub fn unb64(s: &str) -> Option<Vec<u8>> {
    B64.decode(s.trim()).ok()
}
