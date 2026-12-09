use axum::{
    body::Bytes,
    extract::State,
    http::HeaderMap,
    response::IntoResponse,
};
use serde::{Deserialize, Serialize};
use uuid::Uuid;

use crate::{
    error::AppError,
    response::ApiResponse,
    services::payment_service,
    state::AppState,
};

#[derive(Deserialize)]
struct PaymentWebhookPayload {
    transaction_id: Uuid,
    status: String, // "paid" | "failed"
    external_reference: Option<String>,
    idempotency_key: Option<String>,
}

#[derive(Serialize)]
pub struct WebhookAck {
    pub received: bool,
}

/// Payment gateway webhook callback (Midtrans/Xendit) with HMAC-SHA512 verification & idempotency.
pub async fn handle_payment_webhook(
    State(state): State<AppState>,
    headers: HeaderMap,
    body: Bytes,
) -> Result<impl IntoResponse, AppError> {
    let signature = headers
        .get("x-callback-signature")
        .and_then(|v| v.to_str().ok())
        .ok_or_else(|| AppError::Unauthorized("Missing webhook signature".to_string()))?;

    if !payment_service::verify_webhook_signature(
        &state.config.payment_webhook_secret,
        &body,
        signature,
    ) {
        return Err(AppError::Unauthorized("Invalid webhook signature".to_string()));
    }

    let payload: PaymentWebhookPayload = serde_json::from_slice(&body)
        .map_err(|e| AppError::BadRequest(format!("Invalid JSON payload: {e}")))?;

    let mut tx = state.db.begin().await?;

    if let Some(ref idem) = payload.idempotency_key {
        let already: bool = sqlx::query_scalar(
            "SELECT EXISTS(SELECT 1 FROM transactions WHERE idempotency_key = $1 AND status = 'paid')",
        )
        .bind(idem)
        .fetch_one(&mut *tx)
        .await?;
        if already {
            return Ok(ApiResponse::ok(WebhookAck { received: true }));
        }
    }

    sqlx::query(
        r#"
        UPDATE transactions
        SET external_reference = COALESCE($2, external_reference),
            idempotency_key = COALESCE($3, idempotency_key)
        WHERE id = $1
        "#,
    )
    .bind(payload.transaction_id)
    .bind(payload.external_reference.as_deref())
    .bind(payload.idempotency_key.as_deref())
    .execute(&mut *tx)
    .await?;

    if payload.status == "paid" {
        payment_service::fulfill_paid_transaction(&mut tx, payload.transaction_id).await?;
    } else if payload.status == "failed" {
        sqlx::query("UPDATE transactions SET status = 'failed' WHERE id = $1 AND status = 'pending'")
            .bind(payload.transaction_id)
            .execute(&mut *tx)
            .await?;
    }

    tx.commit().await?;
    Ok(ApiResponse::ok(WebhookAck { received: true }))
}
