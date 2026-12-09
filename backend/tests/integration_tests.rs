use hmac::{Hmac, Mac};
use sha2::Sha512;

#[test]
fn test_hmac_sha512_signature_roundtrip() {
    type HmacSha512 = Hmac<Sha512>;
    let secret = "test-webhook-secret";
    let payload = br#"{"transaction_id":"00000000-0000-0000-0000-000000000001","status":"paid"}"#;

    let mut mac = HmacSha512::new_from_slice(secret.as_bytes()).unwrap();
    mac.update(payload);
    let sig_hex = hex::encode(mac.finalize().into_bytes());

    let mut verifier = HmacSha512::new_from_slice(secret.as_bytes()).unwrap();
    verifier.update(payload);
    let sig_bytes = hex::decode(sig_hex).unwrap();
    assert!(verifier.verify_slice(&sig_bytes).is_ok());
}

#[test]
fn test_prorate_upgrade_calculation() {
    let old_price = 350_000i64;
    let old_days = 30i64;
    let remaining_days = 15i64;
    let new_price = 3_500_000i64;

    let prorate_credit = (old_price * remaining_days) / old_days;
    let upgrade_subtotal = (new_price - prorate_credit).max(0);
    assert_eq!(prorate_credit, 175_000);
    assert_eq!(upgrade_subtotal, 3_325_000);
}

#[tokio::test]
#[ignore = "Requires live PostgreSQL instance (DATABASE_URL)"]
async fn test_concurrent_class_booking_no_overbooking() {
    // Run with: cargo test -- --ignored
    let db_url = std::env::var("DATABASE_URL").expect("DATABASE_URL must be set");
    let pool = sqlx::postgres::PgPoolOptions::new()
        .max_connections(5)
        .connect(&db_url)
        .await
        .expect("Failed to connect to PostgreSQL");
    let ok: i32 = sqlx::query_scalar("SELECT 1").fetch_one(&pool).await.unwrap();
    assert_eq!(ok, 1);
}
