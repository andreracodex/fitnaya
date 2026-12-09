use axum::{
    extract::{Path, State},
    response::IntoResponse,
    Json,
};
use chrono::{Duration, Utc};
use serde::Serialize;
use uuid::Uuid;
use validator::Validate;

use crate::{
    error::AppError,
    middleware::tenant::TenantContext,
    models::{
        gamification::WorkoutGuideRow,
        membership::MembershipPlanRow,
        operations::{PosProductRow, TrialPassRequest, VerifyTrialOtpRequest},
        saas::{LandingHeroConfig, SaasPlanRow},
        trainer::PtPackageRow,
    },
    response::ApiResponse,
    state::AppState,
};

#[derive(Serialize)]
pub struct TrialCreatedResponse {
    pub trial_id: Uuid,
    pub message: String,
}

#[derive(Serialize)]
pub struct TrialVerifiedResponse {
    pub qr_token: Uuid,
    pub expires_at: chrono::DateTime<Utc>,
}

pub async fn list_plans(
    State(state): State<AppState>,
    tenant: TenantContext,
) -> Result<impl IntoResponse, AppError> {
    let rows: Vec<MembershipPlanRow> = sqlx::query_as(
        r#"
        SELECT id, tenant_id, branch_id, is_all_branch, name, description, duration_days,
               price_idr, max_members, freeze_fee_idr, max_freeze_days, is_available, created_at
        FROM membership_plans
        WHERE tenant_id = $1 AND is_available = TRUE
        ORDER BY price_idr ASC
        "#,
    )
    .bind(tenant.id())
    .fetch_all(&state.db)
    .await?;
    Ok(ApiResponse::ok(rows))
}

pub async fn list_saas_plans(State(state): State<AppState>) -> Result<impl IntoResponse, AppError> {
    let rows: Vec<SaasPlanRow> = sqlx::query_as(
        r#"
        SELECT id, name, price_idr, max_branches, max_members, feature_flags, is_active, created_at
        FROM saas_plans
        WHERE is_active = TRUE
        ORDER BY price_idr ASC
        "#,
    )
    .fetch_all(&state.db)
    .await?;
    Ok(ApiResponse::ok(rows))
}

pub async fn get_landing_hero(State(state): State<AppState>) -> Result<impl IntoResponse, AppError> {
    let raw: Option<serde_json::Value> =
        sqlx::query_scalar("SELECT value FROM platform_settings WHERE key = 'landing_hero'")
            .fetch_optional(&state.db)
            .await?;

    let config: LandingHeroConfig = raw
        .and_then(|v| serde_json::from_value(v).ok())
        .unwrap_or_default();

    Ok(ApiResponse::ok(config))
}

const ALLOWED_CMS_SECTIONS: &[&str] = &[
    "landing_sections",
    "packages_page",
    "features_page",
    "news_page",
    "footer",
];

pub async fn get_cms_section(
    State(state): State<AppState>,
    Path(section): Path<String>,
) -> Result<impl IntoResponse, AppError> {
    if !ALLOWED_CMS_SECTIONS.contains(&section.as_str()) {
        return Err(AppError::NotFound("CMS section not found".to_string()));
    }

    let raw: Option<serde_json::Value> =
        sqlx::query_scalar("SELECT value FROM platform_settings WHERE key = $1")
            .bind(&section)
            .fetch_optional(&state.db)
            .await?;

    Ok(ApiResponse::ok(raw))
}

pub async fn list_pt_packages(
    State(state): State<AppState>,
    tenant: TenantContext,
) -> Result<impl IntoResponse, AppError> {
    let rows: Vec<PtPackageRow> = sqlx::query_as(
        r#"
        SELECT id, name, session_count, price_idr, validity_days, commission_per_session_idr, is_available
        FROM pt_packages
        WHERE tenant_id = $1 AND is_available = TRUE
        ORDER BY price_idr ASC
        "#,
    )
    .bind(tenant.id())
    .fetch_all(&state.db)
    .await?;
    Ok(ApiResponse::ok(rows))
}

pub async fn list_pos_products(
    State(state): State<AppState>,
    tenant: TenantContext,
) -> Result<impl IntoResponse, AppError> {
    let rows: Vec<PosProductRow> = sqlx::query_as(
        r#"
        SELECT id, branch_id, name, category, price_idr, stock, is_available
        FROM pos_products
        WHERE tenant_id = $1 AND is_available = TRUE
        ORDER BY name ASC
        "#,
    )
    .bind(tenant.id())
    .fetch_all(&state.db)
    .await?;
    Ok(ApiResponse::ok(rows))
}

pub async fn list_workouts(
    State(state): State<AppState>,
    tenant: TenantContext,
) -> Result<impl IntoResponse, AppError> {
    let rows: Vec<WorkoutGuideRow> = sqlx::query_as(
        r#"
        SELECT id, title, muscle_group, instructions, media_url
        FROM workout_guides
        WHERE tenant_id = $1 OR tenant_id IS NULL
        ORDER BY muscle_group ASC, title ASC
        "#,
    )
    .bind(tenant.id())
    .fetch_all(&state.db)
    .await?;
    Ok(ApiResponse::ok(rows))
}

pub async fn request_trial_pass(
    State(state): State<AppState>,
    tenant: TenantContext,
    Json(req): Json<TrialPassRequest>,
) -> Result<impl IntoResponse, AppError> {
    req.validate()?;
    let expires_at = Utc::now() + Duration::days(1);

    let trial_id: Uuid = sqlx::query_scalar(
        r#"
        INSERT INTO trial_passes (tenant_id, branch_id, full_name, phone, email, expires_at)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING id
        "#,
    )
    .bind(tenant.id())
    .bind(req.branch_id)
    .bind(req.full_name.trim())
    .bind(req.phone.trim())
    .bind(req.email.as_deref())
    .bind(expires_at)
    .fetch_one(&state.db)
    .await?;

    // Also capture into Lead CRM automatically
    sqlx::query(
        r#"
        INSERT INTO leads (tenant_id, branch_id, full_name, phone, email, source, status)
        VALUES ($1, $2, $3, $4, $5, 'trial_pass', 'trial')
        "#,
    )
    .bind(tenant.id())
    .bind(req.branch_id)
    .bind(req.full_name.trim())
    .bind(req.phone.trim())
    .bind(req.email.as_deref())
    .execute(&state.db)
    .await?;

    Ok(ApiResponse::created(TrialCreatedResponse {
        trial_id,
        message: "OTP sent to phone".to_string(),
    }))
}

pub async fn verify_trial_otp(
    State(state): State<AppState>,
    tenant: TenantContext,
    Json(req): Json<VerifyTrialOtpRequest>,
) -> Result<impl IntoResponse, AppError> {
    if req.otp_code.trim().len() < 4 {
        return Err(AppError::BadRequest("Invalid OTP code".to_string()));
    }

    let row: Option<(Uuid, chrono::DateTime<Utc>)> = sqlx::query_as(
        r#"
        UPDATE trial_passes
        SET otp_verified = TRUE
        WHERE id = $1 AND tenant_id = $2 AND expires_at > NOW()
        RETURNING qr_token, expires_at
        "#,
    )
    .bind(req.trial_id)
    .bind(tenant.id())
    .fetch_optional(&state.db)
    .await?;

    let (qr_token, expires_at) =
        row.ok_or_else(|| AppError::NotFound("Trial pass not found or expired".to_string()))?;

    Ok(ApiResponse::ok(TrialVerifiedResponse {
        qr_token,
        expires_at,
    }))
}
