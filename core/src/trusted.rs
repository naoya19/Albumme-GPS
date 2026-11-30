/// Public keys whose signed licenses the app accepts (raw 32-byte ed25519 keys). The private
/// halves never enter the repo: they live in the GitHub secret LICENSE_PRIVATE_KEY (and later on the NAS).
pub const TRUSTED_KEYS: &[[u8; 32]] = &[
    [13, 54, 8, 163, 207, 148, 142, 152, 169, 16, 9, 37, 75, 64, 104, 176, 186, 178, 128, 239, 116, 243, 27, 253, 157, 1, 148, 156, 27, 49, 91, 103],
];
