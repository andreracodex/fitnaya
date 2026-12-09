use axum::{
    extract::{ConnectInfo, State},
    response::IntoResponse,
    Json,
};
use serde::Serialize;
use std::net::SocketAddr;
use utoipa::ToSchema;
use validator::Validate;

use crate::{
    error::AppError,
    middleware::{auth::AuthUser, tenant::TenantContext},
    models::user::{
        AuthResponse, ChangePasswordRequest, ConsentRequest, ForgotPasswordRequest, LoginRequest,
        LogoutRequest, RefreshTokenRequest, RegisterRequest, ResetPasswordRequest,
        TenantConfigResponse, UpdateProfileRequest, UserProfile,
    },
    response::ApiResponse,
    services::auth_service,
    state::AppState,
};

#[derive(Serialize, ToSchema)]
pub struct MessageResponse {
    pub message: String,
}

/// Get public white-label branding & billing configuration for current tenant.
#[utoipa::path(
    get,
    path = "/api/public/tenant-config",
    responses((status = 200, body = ApiResponse<TenantConfigResponse>)),
    tag = "Public"
)]
pub async fn get_tenant_config(tenant: TenantContext) -> impl IntoResponse {
    let t = tenant.0;
    ApiResponse::ok(TenantConfigResponse {
        tenant_id: t.id,
        slug: t.slug,
        gym_name: t.gym_name,
        logo_url: t.logo_url,
        favicon_url: t.favicon_url,
        primary_color: t.primary_color,
        secondary_color: t.secondary_color,
        tax_percent: t.tax_percent,
        service_fee_idr: t.service_fee_idr,
        feature_flags: t.feature_flags,
    })
}

/// Register a new member account within the resolved tenant.
#[utoipa::path(
    post,
    path = "/api/auth/register",
    request_body = RegisterRequest,
    responses((status = 201, body = ApiResponse<AuthResponse>)),
    tag = "Auth"
)]
pub async fn register(
    State(state): State<AppState>,
    tenant: TenantContext,
    ConnectInfo(addr): ConnectInfo<SocketAddr>,
    Json(req): Json<RegisterRequest>,
) -> Result<impl IntoResponse, AppError> {
    req.validate()?;
    let res = auth_service::register(
        &state.db,
        &state.config,
        tenant.id(),
        Some(addr.ip().to_string()),
        req,
    )
    .await?;
    Ok(ApiResponse::created(res))
}

/// Login with email and password.
#[utoipa::path(
    post,
    path = "/api/auth/login",
    request_body = LoginRequest,
    responses((status = 200, body = ApiResponse<AuthResponse>)),
    tag = "Auth"
)]
pub async fn login(
    State(state): State<AppState>,
    tenant: TenantContext,
    Json(req): Json<LoginRequest>,
) -> Result<impl IntoResponse, AppError> {
    req.validate()?;
    let res = auth_service::login(&state.db, &state.config, tenant.id(), req).await?;
    Ok(ApiResponse::ok(res))
}

/// Rotate refresh token and issue a new access/refresh token pair.
#[utoipa::path(
    post,
    path = "/api/auth/refresh",
    request_body = RefreshTokenRequest,
    responses((status = 200, body = ApiResponse<AuthResponse>)),
    tag = "Auth"
)]
pub async fn refresh(
    State(state): State<AppState>,
    Json(req): Json<RefreshTokenRequest>,
) -> Result<impl IntoResponse, AppError> {
    req.validate()?;
    let res = auth_service::refresh_token(&state.db, &state.config, &req.refresh_token).await?;
    Ok(ApiResponse::ok(res))
}

/// Revoke active refresh token.
#[utoipa::path(
    post,
    path = "/api/auth/logout",
    request_body = LogoutRequest,
    responses((status = 200, body = ApiResponse<MessageResponse>)),
    tag = "Auth"
)]
pub async fn logout(
    State(state): State<AppState>,
    Json(req): Json<LogoutRequest>,
) -> Result<impl IntoResponse, AppError> {
    req.validate()?;
    auth_service::logout(&state.db, &req.refresh_token).await?;
    Ok(ApiResponse::ok(MessageResponse {
        message: "Logged out successfully".to_string(),
    }))
}

/// Get current authenticated user's profile.
#[utoipa::path(
    get,
    path = "/api/auth/me",
    responses((status = 200, body = ApiResponse<UserProfile>)),
    security(("bearer_auth" = [])),
    tag = "Auth"
)]
pub async fn me(
    State(state): State<AppState>,
    auth: AuthUser,
) -> Result<impl IntoResponse, AppError> {
    let profile = auth_service::get_profile(&state.db, auth.user_id).await?;
    Ok(ApiResponse::ok(profile))
}

/// Update current authenticated user's profile.
#[utoipa::path(
    patch,
    path = "/api/auth/profile",
    request_body = UpdateProfileRequest,
    responses((status = 200, body = ApiResponse<UserProfile>)),
    security(("bearer_auth" = [])),
    tag = "Auth"
)]
pub async fn update_profile(
    State(state): State<AppState>,
    auth: AuthUser,
    Json(req): Json<UpdateProfileRequest>,
) -> Result<impl IntoResponse, AppError> {
    req.validate()?;
    let profile = auth_service::update_profile(&state.db, auth.user_id, req).await?;
    Ok(ApiResponse::ok(profile))
}

/// Change password for current authenticated user.
#[utoipa::path(
    patch,
    path = "/api/auth/change-password",
    request_body = ChangePasswordRequest,
    responses((status = 200, body = ApiResponse<MessageResponse>)),
    security(("bearer_auth" = [])),
    tag = "Auth"
)]
pub async fn change_password(
    State(state): State<AppState>,
    auth: AuthUser,
    Json(req): Json<ChangePasswordRequest>,
) -> Result<impl IntoResponse, AppError> {
    req.validate()?;
    auth_service::change_password(&state.db, auth.user_id, req).await?;
    Ok(ApiResponse::ok(MessageResponse {
        message: "Password updated".to_string(),
    }))
}

/// Request password reset token/OTP.
#[utoipa::path(
    post,
    path = "/api/auth/forgot-password",
    request_body = ForgotPasswordRequest,
    responses((status = 200, body = ApiResponse<MessageResponse>)),
    tag = "Auth"
)]
pub async fn forgot_password(
    State(state): State<AppState>,
    tenant: TenantContext,
    Json(req): Json<ForgotPasswordRequest>,
) -> Result<impl IntoResponse, AppError> {
    req.validate()?;
    auth_service::forgot_password(&state.db, &state.http, &state.config, tenant.id(), req).await?;
    Ok(ApiResponse::ok(MessageResponse {
        message: "If the email exists, reset instructions have been sent".to_string(),
    }))
}

/// Reset password using token.
#[utoipa::path(
    post,
    path = "/api/auth/reset-password",
    request_body = ResetPasswordRequest,
    responses((status = 200, body = ApiResponse<MessageResponse>)),
    tag = "Auth"
)]
pub async fn reset_password(
    State(state): State<AppState>,
    Json(req): Json<ResetPasswordRequest>,
) -> Result<impl IntoResponse, AppError> {
    req.validate()?;
    auth_service::reset_password(&state.db, req).await?;
    Ok(ApiResponse::ok(MessageResponse {
        message: "Password reset successful".to_string(),
    }))
}

/// Record acceptance of Terms of Service or Liability Waiver.
#[utoipa::path(
    post,
    path = "/api/auth/consent",
    request_body = ConsentRequest,
    responses((status = 200, body = ApiResponse<MessageResponse>)),
    security(("bearer_auth" = [])),
    tag = "Auth"
)]
pub async fn record_consent(
    State(state): State<AppState>,
    tenant: TenantContext,
    auth: AuthUser,
    ConnectInfo(addr): ConnectInfo<SocketAddr>,
    Json(req): Json<ConsentRequest>,
) -> Result<impl IntoResponse, AppError> {
    req.validate()?;
    auth_service::record_consent(
        &state.db,
        tenant.id(),
        auth.user_id,
        Some(addr.ip().to_string()),
        req,
    )
    .await?;
    Ok(ApiResponse::ok(MessageResponse {
        message: "Consent recorded".to_string(),
    }))
}

/// Soft-delete and anonymize personal data (UU PDP compliance).
#[utoipa::path(
    delete,
    path = "/api/auth/account",
    responses((status = 200, body = ApiResponse<MessageResponse>)),
    security(("bearer_auth" = [])),
    tag = "Auth"
)]
pub async fn delete_account(
    State(state): State<AppState>,
    auth: AuthUser,
) -> Result<impl IntoResponse, AppError> {
    auth_service::soft_delete_account(&state.db, auth.user_id).await?;
    Ok(ApiResponse::ok(MessageResponse {
        message: "Account deleted and personal data anonymized".to_string(),
    }))
}
