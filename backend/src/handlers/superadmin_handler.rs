use axum::{
    extract::{Path, State},
    response::IntoResponse,
    Json,
};
use uuid::Uuid;
use validator::Validate;

use crate::{
    error::AppError,
    middleware::auth::SuperAdminOnly,
    models::saas::{
        CreateTenantRequest, LandingHeroConfig, PlatformReportResponse, SaasPlanRow, TenantRow,
        UpdateTenantStatusRequest, UpsertSaasPlanRequest,
    },
    response::ApiResponse,
    services::auth_service,
    state::AppState,
};

pub async fn list_tenants(
    State(state): State<AppState>,
    _admin: SuperAdminOnly,
) -> Result<impl IntoResponse, AppError> {
    let rows: Vec<TenantRow> = sqlx::query_as(
        r#"
        SELECT id, saas_plan_id, slug, custom_domain, gym_name, logo_url, primary_color,
               secondary_color, tax_percent, service_fee_idr, status::text AS status,
               saas_expires_at, created_at
        FROM tenants
        ORDER BY created_at DESC
        "#,
    )
    .fetch_all(&state.db)
    .await?;
    Ok(ApiResponse::ok(rows))
}

pub async fn create_tenant(
    State(state): State<AppState>,
    _admin: SuperAdminOnly,
    Json(req): Json<CreateTenantRequest>,
) -> Result<impl IntoResponse, AppError> {
    req.validate()?;
    let mut tx = state.db.begin().await?;

    let tenant: TenantRow = sqlx::query_as(
        r#"
        INSERT INTO tenants (saas_plan_id, slug, custom_domain, gym_name, status)
        VALUES ($1, $2, $3, $4, 'active')
        RETURNING id, saas_plan_id, slug, custom_domain, gym_name, logo_url, primary_color,
                  secondary_color, tax_percent, service_fee_idr, status::text AS status,
                  saas_expires_at, created_at
        "#,
    )
    .bind(req.saas_plan_id)
    .bind(req.slug.trim().to_lowercase())
    .bind(req.custom_domain.as_deref())
    .bind(req.gym_name.trim())
    .fetch_one(&mut *tx)
    .await?;

    sqlx::query("INSERT INTO branches (tenant_id, name) VALUES ($1, 'Main Branch')")
        .bind(tenant.id)
        .execute(&mut *tx)
        .await?;

    let hash = auth_service::hash_password(&req.owner_password)?;
    sqlx::query(
        r#"
        INSERT INTO users (tenant_id, full_name, email, phone, password_hash, role)
        VALUES ($1, $2, $3, $4, $5, 'owner')
        "#,
    )
    .bind(tenant.id)
    .bind(req.owner_name.trim())
    .bind(req.owner_email.trim().to_lowercase())
    .bind(req.owner_phone.trim())
    .bind(&hash)
    .execute(&mut *tx)
    .await?;

    tx.commit().await?;
    Ok(ApiResponse::created(tenant))
}

pub async fn update_tenant_status(
    State(state): State<AppState>,
    _admin: SuperAdminOnly,
    Path(id): Path<Uuid>,
    Json(req): Json<UpdateTenantStatusRequest>,
) -> Result<impl IntoResponse, AppError> {
    let row: TenantRow = sqlx::query_as(
        r#"
        UPDATE tenants
        SET status = $2::tenant_status
        WHERE id = $1
        RETURNING id, saas_plan_id, slug, custom_domain, gym_name, logo_url, primary_color,
                  secondary_color, tax_percent, service_fee_idr, status::text AS status,
                  saas_expires_at, created_at
        "#,
    )
    .bind(id)
    .bind(&req.status)
    .fetch_optional(&state.db)
    .await?
    .ok_or_else(|| AppError::NotFound("Tenant not found".to_string()))?;

    state.tenant_cache.invalidate(&row.slug).await;
    Ok(ApiResponse::ok(row))
}

pub async fn list_saas_plans(
    State(state): State<AppState>,
    _admin: SuperAdminOnly,
) -> Result<impl IntoResponse, AppError> {
    let rows: Vec<SaasPlanRow> =
        sqlx::query_as("SELECT * FROM saas_plans ORDER BY price_idr ASC")
            .fetch_all(&state.db)
            .await?;
    Ok(ApiResponse::ok(rows))
}

pub async fn create_saas_plan(
    State(state): State<AppState>,
    _admin: SuperAdminOnly,
    Json(req): Json<UpsertSaasPlanRequest>,
) -> Result<impl IntoResponse, AppError> {
    req.validate()?;
    let row: SaasPlanRow = sqlx::query_as(
        r#"
        INSERT INTO saas_plans (name, price_idr, max_branches, max_members, feature_flags, is_active)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *
        "#,
    )
    .bind(req.name.trim())
    .bind(req.price_idr)
    .bind(req.max_branches)
    .bind(req.max_members)
    .bind(&req.feature_flags)
    .bind(req.is_active.unwrap_or(true))
    .fetch_one(&state.db)
    .await?;
    Ok(ApiResponse::created(row))
}

pub async fn update_saas_plan(
    State(state): State<AppState>,
    _admin: SuperAdminOnly,
    Path(id): Path<Uuid>,
    Json(req): Json<UpsertSaasPlanRequest>,
) -> Result<impl IntoResponse, AppError> {
    req.validate()?;
    let row: SaasPlanRow = sqlx::query_as(
        r#"
        UPDATE saas_plans
        SET name = $2, price_idr = $3, max_branches = $4, max_members = $5,
            feature_flags = $6, is_active = COALESCE($7, is_active)
        WHERE id = $1
        RETURNING *
        "#,
    )
    .bind(id)
    .bind(req.name.trim())
    .bind(req.price_idr)
    .bind(req.max_branches)
    .bind(req.max_members)
    .bind(&req.feature_flags)
    .bind(req.is_active)
    .fetch_optional(&state.db)
    .await?
    .ok_or_else(|| AppError::NotFound("SaaS plan not found".to_string()))?;
    Ok(ApiResponse::ok(row))
}

pub async fn platform_report(
    State(state): State<AppState>,
    _admin: SuperAdminOnly,
) -> Result<impl IntoResponse, AppError> {
    let total_tenants: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM tenants")
        .fetch_one(&state.db)
        .await?;
    let active_tenants: i64 =
        sqlx::query_scalar("SELECT COUNT(*) FROM tenants WHERE status = 'active'")
            .fetch_one(&state.db)
            .await?;
    let total_members: i64 =
        sqlx::query_scalar("SELECT COUNT(*) FROM users WHERE role = 'member' AND deleted_at IS NULL")
            .fetch_one(&state.db)
            .await?;
    let estimated_mrr_idr: i64 = sqlx::query_scalar(
        r#"
        SELECT COALESCE(SUM(sp.price_idr), 0)::bigint
        FROM tenants t
        JOIN saas_plans sp ON sp.id = t.saas_plan_id
        WHERE t.status = 'active'
        "#,
    )
    .fetch_one(&state.db)
    .await?;

    Ok(ApiResponse::ok(PlatformReportResponse {
        total_tenants,
        active_tenants,
        total_members,
        estimated_mrr_idr,
    }))
}

pub async fn update_landing_hero(
    State(state): State<AppState>,
    _admin: SuperAdminOnly,
    Json(mut req): Json<LandingHeroConfig>,
) -> Result<impl IntoResponse, AppError> {
    if req.slides.is_empty() {
        req.slides = LandingHeroConfig::default().slides;
    }
    let val = serde_json::to_value(&req)
        .map_err(|e| AppError::BadRequest(format!("Invalid hero config: {e}")))?;

    sqlx::query(
        r#"
        INSERT INTO platform_settings (key, value, updated_at)
        VALUES ('landing_hero', $1, NOW())
        ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()
        "#,
    )
    .bind(&val)
    .execute(&state.db)
    .await?;

    Ok(ApiResponse::ok(req))
}

const ALLOWED_CMS_SECTIONS: &[&str] = &[
    "landing_sections",
    "packages_page",
    "features_page",
    "news_page",
    "footer",
];

pub async fn update_cms_section(
    State(state): State<AppState>,
    _admin: SuperAdminOnly,
    Path(section): Path<String>,
    Json(value): Json<serde_json::Value>,
) -> Result<impl IntoResponse, AppError> {
    if !ALLOWED_CMS_SECTIONS.contains(&section.as_str()) {
        return Err(AppError::NotFound("CMS section not found".to_string()));
    }

    sqlx::query(
        r#"
        INSERT INTO platform_settings (key, value, updated_at)
        VALUES ($1, $2, NOW())
        ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()
        "#,
    )
    .bind(&section)
    .bind(&value)
    .execute(&state.db)
    .await?;

    Ok(ApiResponse::ok(value))
}
