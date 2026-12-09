use axum::{
    extract::State,
    http::HeaderMap,
    response::IntoResponse,
    Json,
};

use crate::{
    error::AppError,
    middleware::tenant::TenantContext,
    models::operations::{CheckinVerifyRequest, CheckoutRequest},
    response::ApiResponse,
    services::checkin_service,
    state::AppState,
};

fn verify_gate_key(headers: &HeaderMap, expected: &str) -> Result<(), AppError> {
    let key = headers
        .get("x-gate-api-key")
        .and_then(|v| v.to_str().ok())
        .ok_or_else(|| AppError::Unauthorized("Missing X-Gate-Api-Key".to_string()))?;
    if key != expected {
        return Err(AppError::Unauthorized("Invalid Gate API Key".to_string()));
    }
    Ok(())
}

/// Self-service turnstile QR or RFID check-in.
pub async fn gate_checkin(
    State(state): State<AppState>,
    tenant: TenantContext,
    headers: HeaderMap,
    Json(req): Json<CheckinVerifyRequest>,
) -> Result<impl IntoResponse, AppError> {
    tenant.require_feature("turnstile_gate")?;
    verify_gate_key(&headers, &state.config.gate_api_key)?;

    let method = if req.rfid_uid.is_some() {
        "rfid"
    } else {
        "qr_gate"
    };
    let res = checkin_service::verify_and_checkin(&state.db, tenant.id(), None, method, req).await?;
    Ok(ApiResponse::ok(res))
}

/// Self-service turnstile check-out.
pub async fn gate_checkout(
    State(state): State<AppState>,
    tenant: TenantContext,
    headers: HeaderMap,
    Json(req): Json<CheckoutRequest>,
) -> Result<impl IntoResponse, AppError> {
    tenant.require_feature("turnstile_gate")?;
    verify_gate_key(&headers, &state.config.gate_api_key)?;

    let row = checkin_service::checkout_member(&state.db, tenant.id(), req.member_id).await?;
    Ok(ApiResponse::ok(row))
}
