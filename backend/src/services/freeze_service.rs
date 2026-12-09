use chrono::{Duration, Utc};
use reqwest::Client;
use sqlx::PgPool;
use uuid::Uuid;

use crate::{
    config::Config,
    error::AppError,
    middleware::tenant::TenantContext,
    models::membership::{FreezeRequest, PaymentCheckoutResponse},
    services::{payment_service, promo_service},
};

/// Create a paid membership freeze request and pending freeze_fee transaction.
pub async fn request_freeze(
    db: &PgPool,
    http: &Client,
    config: &Config,
    tenant: &TenantContext,
    member_id: Uuid,
    req: FreezeRequest,
) -> Result<PaymentCheckoutResponse, AppError> {
    let mut tx = db.begin().await?;

    let sub: Option<(Uuid, i64, i32)> = sqlx::query_as(
        r#"
        SELECT ms.id, mp.freeze_fee_idr, mp.max_freeze_days
        FROM member_subscriptions ms
        JOIN membership_plans mp ON mp.id = ms.plan_id
        WHERE ms.tenant_id = $1 AND ms.user_id = $2 AND ms.status = 'active' AND ms.end_date > NOW()
        ORDER BY ms.end_date DESC
        LIMIT 1
        "#,
    )
    .bind(tenant.id())
    .bind(member_id)
    .fetch_optional(&mut *tx)
    .await?;

    let (subscription_id, freeze_fee_idr, max_freeze_days) = sub.ok_or_else(|| {
        AppError::BadRequest("No active subscription eligible for freeze".to_string())
    })?;

    if req.duration_days > max_freeze_days {
        return Err(AppError::BadRequest(format!(
            "Freeze duration exceeds max_freeze_days ({max_freeze_days})"
        )));
    }

    let customer_email: String = sqlx::query_scalar("SELECT email FROM users WHERE id = $1")
        .bind(member_id)
        .fetch_one(&mut *tx)
        .await?;

    let breakdown = promo_service::calculate_checkout(
        &mut tx,
        tenant.id(),
        freeze_fee_idr,
        None,
        tenant.0.tax_percent,
        0,
    )
    .await?;

    let tx_id: Uuid = sqlx::query_scalar(
        r#"
        INSERT INTO transactions (tenant_id, user_id, subscription_id, type, discount_idr, tax_idr, service_fee_idr, amount_idr, method, status)
        VALUES ($1, $2, $3, 'freeze_fee', 0, $4, 0, $5, 'online_gateway', 'pending')
        RETURNING id
        "#,
    )
    .bind(tenant.id())
    .bind(member_id)
    .bind(subscription_id)
    .bind(breakdown.tax_idr)
    .bind(breakdown.total_amount_idr)
    .fetch_one(&mut *tx)
    .await?;

    let start_date = Utc::now();
    let end_date = start_date + Duration::days(req.duration_days as i64);

    sqlx::query(
        r#"
        INSERT INTO membership_freezes (tenant_id, subscription_id, user_id, transaction_id, start_date, end_date, duration_days, fee_idr, reason, status)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'pending_payment')
        "#,
    )
    .bind(tenant.id())
    .bind(subscription_id)
    .bind(member_id)
    .bind(tx_id)
    .bind(start_date)
    .bind(end_date)
    .bind(req.duration_days)
    .bind(breakdown.total_amount_idr)
    .bind(req.reason.as_deref())
    .execute(&mut *tx)
    .await?;

    let payment_url = payment_service::create_gateway_invoice(
        http,
        config,
        tx_id,
        breakdown.total_amount_idr,
        &format!("Membership Freeze ({} hari)", req.duration_days),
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
        subtotal_idr: freeze_fee_idr,
        discount_idr: 0,
        tax_idr: breakdown.tax_idr,
        service_fee_idr: 0,
        total_amount_idr: breakdown.total_amount_idr,
        payment_url,
    })
}
