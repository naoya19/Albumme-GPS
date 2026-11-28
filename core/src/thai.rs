use chrono::{DateTime, Datelike, FixedOffset, Timelike};

const MONTHS: [&str; 12] = [
    "มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน",
    "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม",
];

// shortcut: fixed Thailand time (UTC+7), upgrade if the app ever needs other time zones.
fn local(iso: &str) -> Option<DateTime<FixedOffset>> {
    let tz = FixedOffset::east_opt(7 * 3600)?;
    DateTime::parse_from_rfc3339(iso).ok().map(|d| d.with_timezone(&tz))
}

/// "23 ตุลาคม 2569" (Buddhist-era year).
pub fn format_thai_date(iso: &str) -> String {
    match local(iso) {
        Some(d) => format!("{} {} {}", d.day(), MONTHS[d.month0() as usize], d.year() + 543),
        None => "ไม่ทราบวันที่".to_string(),
    }
}

/// Key for grouping photos taken on the same calendar day.
pub fn day_key(iso: &str) -> String {
    match local(iso) {
        Some(d) => format!("{:04}-{:02}-{:02}", d.year(), d.month(), d.day()),
        None => "unknown".to_string(),
    }
}

/// "09:42 น." (Thailand time).
pub fn format_thai_time(iso: &str) -> String {
    match local(iso) {
        Some(d) => format!("{:02}:{:02} น.", d.hour(), d.minute()),
        None => String::new(),
    }
}
