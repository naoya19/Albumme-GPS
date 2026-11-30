use albumme_core::*;

const SEED: [u8; 32] = [7; 32];
const NOW: i64 = 1_800_000_000_000;

// expected strings come from the independent Python `promptpay` library
#[test]
fn promptpay_payload_matches_reference() {
    assert_eq!(promptpay_payload("099-004-3515", 33).unwrap(), "00020101021229370016A000000677010111011300669900435155802TH5303764540533.0063042A80");
    assert_eq!(promptpay_payload("0990043515", 1365).unwrap(), "00020101021229370016A000000677010111011300669900435155802TH530376454071365.0063045BC8");
    assert!(qr_svg(&promptpay_payload("0990043515", 60).unwrap()).unwrap().contains("<svg"));
}

#[test]
fn promptpay_rejects_bad_phone() {
    assert!(promptpay_payload("12345", 10).is_err());
}

#[test]
fn license_roundtrip_device_expiry_and_tamper() {
    let key = public_key(&SEED);
    let t = issue(&SEED, "premium_30d", "abcd1234", NOW).unwrap();
    let until = verify(&t, "ABCD1234", NOW + 1000, &[key]).unwrap();
    assert_eq!(until, NOW + 30 * 86_400_000);
    assert!(verify(&format!(" {}\n{} ", &t[..10], &t[10..]), "abcd1234", NOW, &[key]).is_ok(), "whitespace from pasting is ignored");
    assert!(matches!(verify(&t, "other", NOW, &[key]), Err(Error::BadLicense)), "other device");
    assert!(matches!(verify(&t, "abcd1234", until, &[key]), Err(Error::LicenseExpired)));
    assert!(matches!(verify(&t, "abcd1234", NOW, &[public_key(&[8; 32])]), Err(Error::BadLicense)), "wrong key");
    let mut bad = t.clone();
    bad.replace_range(5..6, if &t[5..6] == "A" { "B" } else { "A" });
    assert!(verify(&bad, "abcd1234", NOW, &[key]).is_err(), "tampered");
    let life = issue(&SEED, "premium_lifetime", "abcd1234", NOW).unwrap();
    assert_eq!(verify(&life, "abcd1234", NOW, &[key]).unwrap(), FOREVER_MS);
    assert!(issue(&SEED, "nope", "x", NOW).is_err());
}
