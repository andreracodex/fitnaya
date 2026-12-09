use chrono::{Duration, Utc};
use hmac::{Hmac, Mac};
use reqwest::Client;
use serde_json::{json, Value};
use sha2::Sha512;
use sqlx::{Postgres, Transaction};
use uuid::Uuid;

use crate::{
    config::Config,
    error::AppError,
    middleware::tenant::TenantContext,
    models::{
        membership::{PaymentCheckoutResponse, SubscribeRequest, UpgradePlanRequest},
        operations::{ManualTransactionRequest, TransactionRow},
    },
    services::promo_service,
};

type HmacSha512 = Hmac<Sha512>;

/// Call Midtrans Snap or Xendit Invoice API to generate a real checkout URL.
pub async fn create_gateway_invoice(
    http: &Client,
    config: &Config,
    tx_id: Uuid,
    amount_idr: i64,
    description: &str,
    customer_email: &str,
) -> Result<String, AppError> {
    if config.payment_gateway_server_key.trim().is_empty()
        || config.payment_gateway_server_key.contains("change-me")
    {
        return Err(AppError::Internal(
            "PAYMENT_GATEWAY_SERVER_KEY is not configured".to_string(),
        ));
    }

    let order_id = format!("FIT-{tx_id}");

    match config.payment_provider.as_str() {
        "xendit" => {
            let res = http
                .post("https://api.xendit.co/v2/invoices")
                .basic_auth(&config.payment_gateway_server_key, Some(""))
                .json(&json!({
                    "external_id": order_id,
                    "amount": amount_idr,
                    "payer_email": customer_email,
                    "description": description,
                    "currency": "IDR"
                }))
                .send()
                .await
                .map_err(|e| AppError::Internal(format!("Xendit request failed: {e}")))?;

            let status = res.status();
            let body: Value = res
                .json()
                .await
                .map_err(|e| AppError::Internal(format!("Xendit response parse error: {e}")))?;

            if !status.is_success() {
                return Err(AppError::Internal(format!("Xendit error ({status}): {body}")));
            }

            body.get("invoice_url")
                .and_then(|v| v.as_str())
                .map(|s| s.to_string())
                .ok_or_else(|| AppError::Internal("Missing invoice_url from Xendit".to_string()))
        }
        _ => {
            // Default: Midtrans Snap API
            let endpoint = if config.payment_is_production {
                "https://app.midtrans.com/snap/v1/transactions"
            } else {
                "https://app.sandbox.midtrans.com/snap/v1/transactions"
            };

            let res = http
                .post(endpoint)
                .basic_auth(&config.payment_gateway_server_key, Some(""))
                .json(&json!({
                    "transaction_details": {
                        "order_id": order_id,
                        "gross_amount": amount_idr
                    },
                    "customer_details": {
                        "email": customer_email
                    },
                    "item_details": [{
                        "id": tx_id.to_string(),
                        "price": amount_idr,
                        "quantity": 1,
                        "name": description.chars().take(50).collect::<String>()
                    }]
                }))
                .send()
                .await
                .map_err(|e| AppError::Internal(format!("Midtrans request failed: {e}")))?;

            let status = res.status();
            let body: Value = res
                .json()
                .await
                .map_err(|e| AppError::Internal(format!("Midtrans response parse error: {e}")))?;

            if !status.is_success() {
                return Err(AppError::Internal(format!("Midtrans error ({status}): {body}")));
            }

            body.get("redirect_url")
                .and_then(|v| v.as_str())
                .map(|s| s.to_string())
                .ok_or_else(|| AppError::Internal("Missing redirect_url from Midtrans".to_string()))
        }
    }
}

/// Verify Midtrans/Xendit webhook HMAC-SHA512 signature in constant time.
pub fn verify_webhook_signature(secret: &str, payload: &[u8], signature_hex: &str) -> bool {
    let Ok(mut mac) = HmacSha512::new_from_slice(secret.as_bytes()) else {
        return false;
    };
    mac.update(payload);
    let Ok(sig_bytes) = hex::decode(signature_hex) else {
        return false;
    };
    mac.verify_slice(&sig_bytes).is_ok()
}

/// Create online subscription checkout transaction and generate gateway payment URL.
pub async fn create_subscription_checkout(
    db: &sqlx::PgPool,
    http: &Client,
    config: &Config,
    tenant: &TenantContext,
    user_id: Uuid,
    req: SubscribeRequest,
) -> Result<PaymentCheckoutResponse, AppError> {
    let mut tx = db.begin().await?;

    let (plan_name, price_idr): (String, i64) = sqlx::query_as(
        "SELECT name, price_idr FROM membership_plans WHERE id = $1 AND tenant_id = $2 AND is_available = TRUE",
    )
    .bind(req.plan_id)
    .bind(tenant.id())
    .fetch_optional(&mut *tx)
    .await?
    .ok_or_else(|| AppError::NotFound("Membership plan not found".to_string()))?;

    let customer_email: String =
        sqlx::query_scalar("SELECT email FROM users WHERE id = $1")
            .bind(user_id)
            .fetch_one(&mut *tx)
            .await?;

    let breakdown = promo_service::calculate_checkout(
        &mut tx,
        tenant.id(),
        price_idr,
        req.promo_code.as_deref(),
        tenant.0.tax_percent,
        tenant.0.service_fee_idr,
    )
    .await?;

    let tx_id: Uuid = sqlx::query_scalar(
        r#"
        INSERT INTO transactions (tenant_id, branch_id, user_id, plan_id, promo_id, type, discount_idr, tax_idr, service_fee_idr, amount_idr, method, status)
        VALUES ($1, $2, $3, $4, $5, 'subscription', $6, $7, $8, $9, 'online_gateway', 'pending')
        RETURNING id
        "#,
    )
    .bind(tenant.id())
    .bind(req.branch_id)
    .bind(user_id)
    .bind(req.plan_id)
    .bind(breakdown.promo_id)
    .bind(breakdown.discount_idr)
    .bind(breakdown.tax_idr)
    .bind(breakdown.service_fee_idr)
    .bind(breakdown.total_amount_idr)
    .fetch_one(&mut *tx)
    .await?;

    let payment_url = create_gateway_invoice(
        http,
        config,
        tx_id,
        breakdown.total_amount_idr,
        &format!("Membership: {plan_name}"),
        &customer_email,
    )
    .await?;

    sqlx::query("UPDATE transactions SET external_reference = $2 WHERE id = $1")
        .bind(tx_id)
        .bind(format!("FIT-{tx_id}"))
        .execute(&mut *tx)
        .await?;

    tx.commit().await?;

    Ok(PaymentCheckoutResponse {
        transaction_id: tx_id,
        subtotal_idr: price_idr,
        discount_idr: breakdown.discount_idr,
        tax_idr: breakdown.tax_idr,
        service_fee_idr: breakdown.service_fee_idr,
        total_amount_idr: breakdown.total_amount_idr,
        payment_url,
    })
}

/// Create prorated upgrade checkout transaction from current active plan to a higher plan.
pub async fn create_upgrade_checkout(
    db: &sqlx::PgPool,
    http: &Client,
    config: &Config,
    tenant: &TenantContext,
    user_id: Uuid,
    req: UpgradePlanRequest,
) -> Result<PaymentCheckoutResponse, AppError> {
    let mut tx = db.begin().await?;

    let current: Option<(Uuid, chrono::DateTime<Utc>, i64, i32)> = sqlx::query_as(
        r#"
        SELECT ms.id, ms.end_date, mp.price_idr, mp.duration_days
        FROM member_subscriptions ms
        JOIN membership_plans mp ON mp.id = ms.plan_id
        WHERE ms.tenant_id = $1 AND ms.user_id = $2 AND ms.status = 'active' AND ms.end_date > NOW()
        ORDER BY ms.end_date DESC
        LIMIT 1
        "#,
    )
    .bind(tenant.id())
    .bind(user_id)
    .fetch_optional(&mut *tx)
    .await?;

    let (sub_id, end_date, old_price, old_days) = current
        .ok_or_else(|| AppError::BadRequest("No active subscription to upgrade".to_string()))?;

    let (new_plan_name, new_price): (String, i64) = sqlx::query_as(
        "SELECT name, price_idr FROM membership_plans WHERE id = $1 AND tenant_id = $2 AND is_available = TRUE",
    )
    .bind(req.new_plan_id)
    .bind(tenant.id())
    .fetch_optional(&mut *tx)
    .await?
    .ok_or_else(|| AppError::NotFound("Target plan not found".to_string()))?;

    let customer_email: String =
        sqlx::query_scalar("SELECT email FROM users WHERE id = $1")
            .bind(user_id)
            .fetch_one(&mut *tx)
            .await?;

    let remaining_days = (end_date - Utc::now()).num_days().max(0);
    let prorate_credit = (old_price * remaining_days) / (old_days.max(1) as i64);
    let upgrade_subtotal = (new_price - prorate_credit).max(0);

    let breakdown = promo_service::calculate_checkout(
        &mut tx,
        tenant.id(),
        upgrade_subtotal,
        req.promo_code.as_deref(),
        tenant.0.tax_percent,
        tenant.0.service_fee_idr,
    )
    .await?;

    let tx_id: Uuid = sqlx::query_scalar(
        r#"
        INSERT INTO transactions (tenant_id, user_id, plan_id, subscription_id, promo_id, type, discount_idr, tax_idr, service_fee_idr, amount_idr, method, status)
        VALUES ($1, $2, $3, $4, $5, 'plan_upgrade', $6, $7, $8, $9, 'online_gateway', 'pending')
        RETURNING id
        "#,
    )
    .bind(tenant.id())
    .bind(user_id)
    .bind(req.new_plan_id)
    .bind(sub_id)
    .bind(breakdown.promo_id)
    .bind(breakdown.discount_idr)
    .bind(breakdown.tax_idr)
    .bind(breakdown.service_fee_idr)
    .bind(breakdown.total_amount_idr)
    .fetch_one(&mut *tx)
    .await?;

    let payment_url = create_gateway_invoice(
        http,
        config,
        tx_id,
        breakdown.total_amount_idr,
        &format!("Upgrade: {new_plan_name}"),
        &customer_email,
    )
    .await?;

    sqlx::query("UPDATE transactions SET external_reference = $2 WHERE id = $1")
        .bind(tx_id)
        .bind(format!("FIT-{tx_id}"))
        .execute(&mut *tx)
        .await?;

    tx.commit().await?;

    Ok(PaymentCheckoutResponse {
        transaction_id: tx_id,
        subtotal_idr: upgrade_subtotal,
        discount_idr: breakdown.discount_idr,
        tax_idr: breakdown.tax_idr,
        service_fee_idr: breakdown.service_fee_idr,
        total_amount_idr: breakdown.total_amount_idr,
        payment_url,
    })
}

/// Atomically fulfill a paid transaction (used by both Webhook and Manual Staff POS).
pub async fn fulfill_paid_transaction(
    tx: &mut Transaction<'_, Postgres>,
    transaction_id: Uuid,
) -> Result<(), AppError> {
    #[derive(sqlx::FromRow)]
    struct TxInfo {
        tenant_id: Uuid,
        user_id: Uuid,
        plan_id: Option<Uuid>,
        subscription_id: Option<Uuid>,
        pt_package_id: Option<Uuid>,
        promo_id: Option<Uuid>,
        r#type: String,
        status: String,
    }

    let info: TxInfo = sqlx::query_as(
        r#"
        SELECT tenant_id, user_id, plan_id, subscription_id, pt_package_id, promo_id,
               type::text AS type, status::text AS status
        FROM transactions
        WHERE id = $1
        FOR UPDATE
        "#,
    )
    .bind(transaction_id)
    .fetch_optional(&mut **tx)
    .await?
    .ok_or_else(|| AppError::NotFound("Transaction not found".to_string()))?;

    // Idempotency: skip if already paid
    if info.status == "paid" {
        return Ok(());
    }

    sqlx::query("UPDATE transactions SET status = 'paid' WHERE id = $1")
        .bind(transaction_id)
        .execute(&mut **tx)
        .await?;

    if let Some(promo_id) = info.promo_id {
        sqlx::query("UPDATE promos SET used_count = used_count + 1 WHERE id = $1")
            .bind(promo_id)
            .execute(&mut **tx)
            .await?;
    }

    match info.r#type.as_str() {
        "subscription" => {
            if let Some(plan_id) = info.plan_id {
                let days: i32 =
                    sqlx::query_scalar("SELECT duration_days FROM membership_plans WHERE id = $1")
                        .bind(plan_id)
                        .fetch_one(&mut **tx)
                        .await?;
                let start = Utc::now();
                let end = start + Duration::days(days as i64);
                sqlx::query(
                    r#"
                    INSERT INTO member_subscriptions (tenant_id, user_id, plan_id, promo_id, start_date, end_date, status)
                    VALUES ($1, $2, $3, $4, $5, $6, 'active')
                    "#,
                )
                .bind(info.tenant_id)
                .bind(info.user_id)
                .bind(plan_id)
                .bind(info.promo_id)
                .bind(start)
                .bind(end)
                .execute(&mut **tx)
                .await?;
            }
        }
        "plan_upgrade" => {
            if let (Some(old_sub_id), Some(new_plan_id)) = (info.subscription_id, info.plan_id) {
                sqlx::query("UPDATE member_subscriptions SET status = 'expired' WHERE id = $1")
                    .bind(old_sub_id)
                    .execute(&mut **tx)
                    .await?;
                let days: i32 =
                    sqlx::query_scalar("SELECT duration_days FROM membership_plans WHERE id = $1")
                        .bind(new_plan_id)
                        .fetch_one(&mut **tx)
                        .await?;
                let start = Utc::now();
                let end = start + Duration::days(days as i64);
                sqlx::query(
                    r#"
                    INSERT INTO member_subscriptions (tenant_id, user_id, plan_id, promo_id, start_date, end_date, status)
                    VALUES ($1, $2, $3, $4, $5, $6, 'active')
                    "#,
                )
                .bind(info.tenant_id)
                .bind(info.user_id)
                .bind(new_plan_id)
                .bind(info.promo_id)
                .bind(start)
                .bind(end)
                .execute(&mut **tx)
                .await?;
            }
        }
        "freeze_fee" => {
            if let Some(sub_id) = info.subscription_id {
                let freeze_days: Option<i32> = sqlx::query_scalar(
                    r#"
                    UPDATE membership_freezes
                    SET status = 'active'
                    WHERE transaction_id = $1 AND status = 'pending_payment'
                    RETURNING duration_days
                    "#,
                )
                .bind(transaction_id)
                .fetch_optional(&mut **tx)
                .await?;

                if let Some(days) = freeze_days {
                    sqlx::query(
                        r#"
                        UPDATE member_subscriptions
                        SET status = 'frozen',
                            end_date = end_date + ($2 * INTERVAL '1 day')
                        WHERE id = $1
                        "#,
                    )
                    .bind(sub_id)
                    .bind(days)
                    .execute(&mut **tx)
                    .await?;
                }
            }
        }
        "pt_package" => {
            if let Some(pkg_id) = info.pt_package_id {
                let (sessions, validity): (i32, i32) = sqlx::query_as(
                    "SELECT session_count, validity_days FROM pt_packages WHERE id = $1",
                )
                .bind(pkg_id)
                .fetch_one(&mut **tx)
                .await?;

                sqlx::query(
                    r#"
                    INSERT INTO member_pt_balances (tenant_id, member_id, package_id, remaining_sessions, expires_at)
                    VALUES ($1, $2, $3, $4, NOW() + ($5 * INTERVAL '1 day'))
                    "#,
                )
                .bind(info.tenant_id)
                .bind(info.user_id)
                .bind(pkg_id)
                .bind(sessions)
                .bind(validity)
                .execute(&mut **tx)
                .await?;
            }
        }
        _ => {}
    }

    // Grant referral loyalty points on user's first paid transaction
    let paid_count: i64 = sqlx::query_scalar(
        "SELECT COUNT(*) FROM transactions WHERE user_id = $1 AND status = 'paid'",
    )
    .bind(info.user_id)
    .fetch_one(&mut **tx)
    .await?;

    if paid_count == 1 {
        let referrer: Option<Uuid> =
            sqlx::query_scalar("SELECT referred_by_user_id FROM users WHERE id = $1")
                .bind(info.user_id)
                .fetch_optional(&mut **tx)
                .await?
                .flatten();

        if let Some(ref_id) = referrer {
            sqlx::query(
                "UPDATE loyalty_wallets SET points_balance = points_balance + 100, updated_at = NOW() WHERE user_id = $1",
            )
            .bind(ref_id)
            .execute(&mut **tx)
            .await?;

            sqlx::query(
                r#"
                INSERT INTO loyalty_transactions (tenant_id, user_id, type, points, reference_id, description)
                VALUES ($1, $2, 'earned_referral', 100, $3, 'Referral bonus from first member purchase')
                "#,
            )
            .bind(info.tenant_id)
            .bind(ref_id)
            .bind(info.user_id)
            .execute(&mut **tx)
            .await?;
        }
    }

    Ok(())
}

/// Process manual Cash/EDC transaction by Staff (requires an open cashier shift).
pub async fn process_manual_transaction(
    db: &sqlx::PgPool,
    tenant: &TenantContext,
    staff_id: Uuid,
    req: ManualTransactionRequest,
) -> Result<TransactionRow, AppError> {
    let mut tx = db.begin().await?;

    let shift_id: Uuid = sqlx::query_scalar(
        "SELECT id FROM cashier_shifts WHERE tenant_id = $1 AND staff_id = $2 AND status = 'open' LIMIT 1",
    )
    .bind(tenant.id())
    .bind(staff_id)
    .fetch_optional(&mut *tx)
    .await?
    .ok_or_else(|| AppError::BadRequest("Staff must open a cashier shift first".to_string()))?;

    let subtotal_idr: i64 = match req.r#type.as_str() {
        "subscription" => {
            let pid = req.plan_id.ok_or_else(|| AppError::BadRequest("plan_id required".into()))?;
            sqlx::query_scalar("SELECT price_idr FROM membership_plans WHERE id = $1 AND tenant_id = $2")
                .bind(pid)
                .bind(tenant.id())
                .fetch_one(&mut *tx)
                .await?
        }
        "pt_package" => {
            let pid = req.pt_package_id.ok_or_else(|| AppError::BadRequest("pt_package_id required".into()))?;
            sqlx::query_scalar("SELECT price_idr FROM pt_packages WHERE id = $1 AND tenant_id = $2")
                .bind(pid)
                .bind(tenant.id())
                .fetch_one(&mut *tx)
                .await?
        }
        "pos_retail" => {
            let items = req.items.as_ref().ok_or_else(|| AppError::BadRequest("items required".into()))?;
            let mut sum = 0i64;
            for item in items {
                let (price, stock): (i64, i32) = sqlx::query_as(
                    "SELECT price_idr, stock FROM pos_products WHERE id = $1 AND tenant_id = $2 FOR UPDATE",
                )
                .bind(item.product_id)
                .bind(tenant.id())
                .fetch_one(&mut *tx)
                .await?;
                if stock < item.quantity {
                    return Err(AppError::BadRequest("Insufficient product stock".into()));
                }
                sum += price * item.quantity as i64;
            }
            sum
        }
        _ => return Err(AppError::BadRequest("Unsupported manual transaction type".into())),
    };

    let breakdown = promo_service::calculate_checkout(
        &mut tx,
        tenant.id(),
        subtotal_idr,
        req.promo_code.as_deref(),
        tenant.0.tax_percent,
        0,
    )
    .await?;

    let tx_row: TransactionRow = sqlx::query_as(
        r#"
        INSERT INTO transactions (tenant_id, branch_id, shift_id, user_id, plan_id, pt_package_id, promo_id, processed_by_staff_id, type, discount_idr, tax_idr, service_fee_idr, amount_idr, method, status)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::transaction_type, $10, $11, 0, $12, $13::payment_method, 'pending')
        RETURNING id, user_id, type::text AS type, discount_idr, tax_idr, service_fee_idr, amount_idr, method::text AS method, status::text AS status, created_at
        "#,
    )
    .bind(tenant.id())
    .bind(req.branch_id)
    .bind(shift_id)
    .bind(req.user_id)
    .bind(req.plan_id)
    .bind(req.pt_package_id)
    .bind(breakdown.promo_id)
    .bind(staff_id)
    .bind(&req.r#type)
    .bind(breakdown.discount_idr)
    .bind(breakdown.tax_idr)
    .bind(breakdown.total_amount_idr)
    .bind(&req.method)
    .fetch_one(&mut *tx)
    .await?;

    if req.r#type == "pos_retail" {
        if let Some(items) = &req.items {
            for item in items {
                let price: i64 = sqlx::query_scalar(
                    "UPDATE pos_products SET stock = stock - $2 WHERE id = $1 RETURNING price_idr",
                )
                .bind(item.product_id)
                .bind(item.quantity)
                .fetch_one(&mut *tx)
                .await?;
                sqlx::query(
                    "INSERT INTO transaction_items (transaction_id, product_id, quantity, unit_price_idr, subtotal_idr) VALUES ($1, $2, $3, $4, $5)",
                )
                .bind(tx_row.id)
                .bind(item.product_id)
                .bind(item.quantity)
                .bind(price)
                .bind(price * item.quantity as i64)
                .execute(&mut *tx)
                .await?;
            }
        }
    }

    if req.method == "cash" {
        sqlx::query("UPDATE cashier_shifts SET expected_cash_idr = expected_cash_idr + $2 WHERE id = $1")
            .bind(shift_id)
            .bind(breakdown.total_amount_idr)
            .execute(&mut *tx)
            .await?;
    } else {
        sqlx::query("UPDATE cashier_shifts SET total_edc_idr = total_edc_idr + $2 WHERE id = $1")
            .bind(shift_id)
            .bind(breakdown.total_amount_idr)
            .execute(&mut *tx)
            .await?;
    }

    fulfill_paid_transaction(&mut tx, tx_row.id).await?;
    tx.commit().await?;

    Ok(TransactionRow {
        status: "paid".to_string(),
        ..tx_row
    })
}

/// Owner refund/void transaction atomically.
pub async fn refund_transaction(
    db: &sqlx::PgPool,
    tenant_id: Uuid,
    tx_id: Uuid,
) -> Result<(), AppError> {
    let mut tx = db.begin().await?;

    let tx_type: Option<String> = sqlx::query_scalar(
        r#"
        UPDATE transactions
        SET status = 'refunded'
        WHERE id = $1 AND tenant_id = $2 AND status = 'paid'
        RETURNING type::text
        "#,
    )
    .bind(tx_id)
    .bind(tenant_id)
    .fetch_optional(&mut *tx)
    .await?;

    let tx_type =
        tx_type.ok_or_else(|| AppError::NotFound("Paid transaction not found".to_string()))?;

    if tx_type == "pos_retail" {
        sqlx::query(
            r#"
            UPDATE pos_products p
            SET stock = p.stock + ti.quantity
            FROM transaction_items ti
            WHERE ti.transaction_id = $1 AND ti.product_id = p.id
            "#,
        )
        .bind(tx_id)
        .execute(&mut *tx)
        .await?;
    }

    tx.commit().await?;
    Ok(())
}
