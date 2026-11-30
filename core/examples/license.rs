//! License tool.  keygen | issue <plan> <device>   (private key: env LICENSE_PRIVATE_KEY, base64url 32 bytes)
use albumme_core::{b64, issue, public_key, unb64};
use rand_core::{OsRng, RngCore};

fn seed() -> [u8; 32] {
    let v = unb64(&std::env::var("LICENSE_PRIVATE_KEY").expect("set LICENSE_PRIVATE_KEY")).expect("bad base64");
    v.try_into().expect("key must be 32 bytes")
}

fn main() {
    let a: Vec<String> = std::env::args().collect();
    match a.get(1).map(String::as_str) {
        Some("keygen") => {
            let mut s = [0u8; 32];
            OsRng.fill_bytes(&mut s);
            println!("private: {}\npublic:  {:?}", b64(&s), public_key(&s));
        }
        Some("issue") if a.len() == 4 => {
            let now = chrono::Utc::now().timestamp_millis();
            println!("{}", issue(&seed(), &a[2], &a[3], now).expect("unknown plan"));
        }
        _ => eprintln!("usage: license keygen | license issue <plan> <device>"),
    }
}
