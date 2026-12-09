use axum::{
    extract::{Path, Query, State},
    http::header,
    response::IntoResponse,
    Json,
};
use serde::Deserialize;
use uuid::Uuid;
use validator::Validate;

use crate::{
    error::AppError,
    middleware::auth::OwnerOnly,
    models::{
        gamification::{ChallengeRow, CreateChallengeRequest},
        membership::{MembershipPlanRow, PromoRow, UpsertPlanRequest, UpsertPromoRequest},
        operations::{
            AnalyticsReportResponse, AuditLogRow, BranchRow, CreateStaffRequest, EquipmentRow,
            PosProductRow, RevenueReportResponse, TransactionRow, UpsertBranchRequest,
            UpsertEquipmentRequest, UpsertPosProductRequest, UpdateStaffStatusRequest,
        },
        saas::{UpdateBillingSettingsRequest, UpdateBrandingRequest},
        trainer::{CommissionRow, PtPackageRow, UpsertPtPackageRequest},
    },
    response::{ApiResponse, PaginatedResponse, PaginationQuery},
    services::{audit_service, auth_service, export_service, payment_service},
    state::AppState,
};

#[derive(Deserialize)]
pub struct CsvImportRequest {
    pub csv_content: String,
    pub default_password: Option<String>,
}

pub async fn update_branding(
    State(state): State<AppState>,
    OwnerOnly(auth, tenant): OwnerOnly,
    Json(req): Json<UpdateBrandingRequest>,
) -> Result<impl IntoResponse, AppError> {
    sqlx::query(
        r#"
        UPDATE tenants
        SET gym_name = COALESCE($2, gym_name),
            logo_url = COALESCE($3, logo_url),
            favicon_url = COALESCE($4, favicon_url),
            primary_color = COALESCE($5, primary_color),
            secondary_color = COALESCE($6, secondary_color)
        WHERE id = $1
        "#,
    )
    .bind(tenant.id())
    .bind(req.gym_name.as_deref())
    .bind(req.logo_url.as_deref())
    .bind(req.favicon_url.as_deref())
    .bind(req.primary_color.as_deref())
    .bind(req.secondary_color.as_deref())
    .execute(&state.db)
    .await?;

    state.tenant_cache.invalidate(&tenant.0.slug).await;
    audit_service::log_action(
        &state.db,
        Some(tenant.id()),
        Some(auth.user_id),
        "UPDATE_BRANDING",
        "tenant",
        Some(tenant.id()),
        None,
        None,
    )
    .await?;

    Ok(ApiResponse::ok(serde_json::json!({ "updated": true })))
}

pub async fn update_billing_settings(
    State(state): State<AppState>,
    OwnerOnly(auth, tenant): OwnerOnly,
    Json(req): Json<UpdateBillingSettingsRequest>,
) -> Result<impl IntoResponse, AppError> {
    sqlx::query("UPDATE tenants SET tax_percent = $2, service_fee_idr = $3 WHERE id = $1")
        .bind(tenant.id())
        .bind(req.tax_percent)
        .bind(req.service_fee_idr)
        .execute(&state.db)
        .await?;

    state.tenant_cache.invalidate(&tenant.0.slug).await;
    audit_service::log_action(
        &state.db,
        Some(tenant.id()),
        Some(auth.user_id),
        "UPDATE_BILLING_SETTINGS",
        "tenant",
        Some(tenant.id()),
        None,
        None,
    )
    .await?;

    Ok(ApiResponse::ok(serde_json::json!({ "updated": true })))
}

pub async fn import_members_csv(
    State(state): State<AppState>,
    OwnerOnly(auth, tenant): OwnerOnly,
    Json(req): Json<CsvImportRequest>,
) -> Result<impl IntoResponse, AppError> {
    tenant.require_feature("csv_import")?;
    let default_pw = req
        .default_password
        .unwrap_or_else(|| "MemberImport123!".to_string());
    let pw_hash = auth_service::hash_password(&default_pw)?;

    let mut rdr = csv::Reader::from_reader(req.csv_content.as_bytes());
    let mut tx = state.db.begin().await?;
    let mut imported = 0i64;

    for result in rdr.records() {
        let rec = result.map_err(|e| AppError::BadRequest(format!("Invalid CSV row: {e}")))?;
        let full_name = rec.get(0).unwrap_or("").trim();
        let email = rec.get(1).unwrap_or("").trim().to_lowercase();
        let phone = rec.get(2).unwrap_or("").trim();
        if full_name.is_empty() || email.is_empty() || phone.is_empty() {
            continue;
        }
        sqlx::query(
            r#"
            INSERT INTO users (tenant_id, full_name, email, phone, password_hash, role)
            VALUES ($1, $2, $3, $4, $5, 'member')
            ON CONFLICT DO NOTHING
            "#,
        )
        .bind(tenant.id())
        .bind(full_name)
        .bind(&email)
        .bind(phone)
        .bind(&pw_hash)
        .execute(&mut *tx)
        .await?;
        imported += 1;
    }

    tx.commit().await?;
    audit_service::log_action(
        &state.db,
        Some(tenant.id()),
        Some(auth.user_id),
        "IMPORT_MEMBERS_CSV",
        "users",
        None,
        Some(serde_json::json!({ "imported": imported })),
        None,
    )
    .await?;

    Ok(ApiResponse::created(serde_json::json!({ "imported_count": imported })))
}

pub async fn create_branch(
    State(state): State<AppState>,
    OwnerOnly(_auth, tenant): OwnerOnly,
    Json(req): Json<UpsertBranchRequest>,
) -> Result<impl IntoResponse, AppError> {
    tenant.require_feature("multi_branch")?;
    req.validate()?;
    let row: BranchRow = sqlx::query_as(
        r#"
        INSERT INTO branches (tenant_id, name, address, phone, is_active)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING id, name, address, phone, is_active
        "#,
    )
    .bind(tenant.id())
    .bind(req.name.trim())
    .bind(req.address.as_deref())
    .bind(req.phone.as_deref())
    .bind(req.is_active.unwrap_or(true))
    .fetch_one(&state.db)
    .await?;
    Ok(ApiResponse::created(row))
}

pub async fn update_branch(
    State(state): State<AppState>,
    OwnerOnly(_auth, tenant): OwnerOnly,
    Path(id): Path<Uuid>,
    Json(req): Json<UpsertBranchRequest>,
) -> Result<impl IntoResponse, AppError> {
    req.validate()?;
    let row: BranchRow = sqlx::query_as(
        r#"
        UPDATE branches
        SET name = $3, address = COALESCE($4, address), phone = COALESCE($5, phone),
            is_active = COALESCE($6, is_active)
        WHERE id = $1 AND tenant_id = $2
        RETURNING id, name, address, phone, is_active
        "#,
    )
    .bind(id)
    .bind(tenant.id())
    .bind(req.name.trim())
    .bind(req.address.as_deref())
    .bind(req.phone.as_deref())
    .bind(req.is_active)
    .fetch_optional(&state.db)
    .await?
    .ok_or_else(|| AppError::NotFound("Branch not found".to_string()))?;
    Ok(ApiResponse::ok(row))
}

pub async fn create_staff(
    State(state): State<AppState>,
    OwnerOnly(auth, tenant): OwnerOnly,
    Json(req): Json<CreateStaffRequest>,
) -> Result<impl IntoResponse, AppError> {
    if !matches!(req.role.as_str(), "staff" | "trainer") {
        return Err(AppError::BadRequest("role must be 'staff' or 'trainer'".into()));
    }
    let hash = auth_service::hash_password(&req.password)?;
    let id: Uuid = sqlx::query_scalar(
        r#"
        INSERT INTO users (tenant_id, full_name, email, phone, password_hash, role)
        VALUES ($1, $2, $3, $4, $5, $6::user_role)
        RETURNING id
        "#,
    )
    .bind(tenant.id())
    .bind(req.full_name.trim())
    .bind(req.email.trim().to_lowercase())
    .bind(req.phone.trim())
    .bind(&hash)
    .bind(&req.role)
    .fetch_one(&state.db)
    .await?;

    audit_service::log_action(
        &state.db,
        Some(tenant.id()),
        Some(auth.user_id),
        "CREATE_STAFF",
        "user",
        Some(id),
        Some(serde_json::json!({ "role": req.role })),
        None,
    )
    .await?;
    Ok(ApiResponse::created(serde_json::json!({ "id": id })))
}

pub async fn update_staff_status(
    State(state): State<AppState>,
    OwnerOnly(auth, tenant): OwnerOnly,
    Path(id): Path<Uuid>,
    Json(req): Json<UpdateStaffStatusRequest>,
) -> Result<impl IntoResponse, AppError> {
    sqlx::query(
        "UPDATE users SET is_active = $3, updated_at = NOW() WHERE id = $1 AND tenant_id = $2 AND role IN ('staff', 'trainer')",
    )
    .bind(id)
    .bind(tenant.id())
    .bind(req.is_active)
    .execute(&state.db)
    .await?;

    audit_service::log_action(
        &state.db,
        Some(tenant.id()),
        Some(auth.user_id),
        "UPDATE_STAFF_STATUS",
        "user",
        Some(id),
        Some(serde_json::json!({ "is_active": req.is_active })),
        None,
    )
    .await?;
    Ok(ApiResponse::ok(serde_json::json!({ "is_active": req.is_active })))
}

pub async fn create_plan(
    State(state): State<AppState>,
    OwnerOnly(_auth, tenant): OwnerOnly,
    Json(req): Json<UpsertPlanRequest>,
) -> Result<impl IntoResponse, AppError> {
    req.validate()?;
    let row: MembershipPlanRow = sqlx::query_as(
        r#"
        INSERT INTO membership_plans (tenant_id, branch_id, is_all_branch, name, description, duration_days, price_idr, max_members, freeze_fee_idr, max_freeze_days, is_available)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
        RETURNING *
        "#,
    )
    .bind(tenant.id())
    .bind(req.branch_id)
    .bind(req.is_all_branch.unwrap_or(true))
    .bind(req.name.trim())
    .bind(req.description.as_deref())
    .bind(req.duration_days)
    .bind(req.price_idr)
    .bind(req.max_members.unwrap_or(1))
    .bind(req.freeze_fee_idr.unwrap_or(0))
    .bind(req.max_freeze_days.unwrap_or(30))
    .bind(req.is_available.unwrap_or(true))
    .fetch_one(&state.db)
    .await?;
    Ok(ApiResponse::created(row))
}

pub async fn update_plan(
    State(state): State<AppState>,
    OwnerOnly(auth, tenant): OwnerOnly,
    Path(id): Path<Uuid>,
    Json(req): Json<UpsertPlanRequest>,
) -> Result<impl IntoResponse, AppError> {
    req.validate()?;
    let row: MembershipPlanRow = sqlx::query_as(
        r#"
        UPDATE membership_plans
        SET name = $3, description = COALESCE($4, description), duration_days = $5,
            price_idr = $6, max_members = COALESCE($7, max_members),
            freeze_fee_idr = COALESCE($8, freeze_fee_idr),
            max_freeze_days = COALESCE($9, max_freeze_days),
            is_available = COALESCE($10, is_available)
        WHERE id = $1 AND tenant_id = $2
        RETURNING *
        "#,
    )
    .bind(id)
    .bind(tenant.id())
    .bind(req.name.trim())
    .bind(req.description.as_deref())
    .bind(req.duration_days)
    .bind(req.price_idr)
    .bind(req.max_members)
    .bind(req.freeze_fee_idr)
    .bind(req.max_freeze_days)
    .bind(req.is_available)
    .fetch_optional(&state.db)
    .await?
    .ok_or_else(|| AppError::NotFound("Plan not found".to_string()))?;

    audit_service::log_action(
        &state.db,
        Some(tenant.id()),
        Some(auth.user_id),
        "UPDATE_PLAN",
        "membership_plan",
        Some(id),
        None,
        None,
    )
    .await?;
    Ok(ApiResponse::ok(row))
}

pub async fn create_promo(
    State(state): State<AppState>,
    OwnerOnly(_auth, tenant): OwnerOnly,
    Json(req): Json<UpsertPromoRequest>,
) -> Result<impl IntoResponse, AppError> {
    req.validate()?;
    let row: PromoRow = sqlx::query_as(
        r#"
        INSERT INTO promos (tenant_id, code, discount_percent, discount_amount_idr, max_uses, valid_from, valid_until, is_active)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING id, code, discount_percent, discount_amount_idr, max_uses, used_count, valid_from, valid_until, is_active
        "#,
    )
    .bind(tenant.id())
    .bind(req.code.trim().to_uppercase())
    .bind(req.discount_percent)
    .bind(req.discount_amount_idr)
    .bind(req.max_uses)
    .bind(req.valid_from)
    .bind(req.valid_until)
    .bind(req.is_active.unwrap_or(true))
    .fetch_one(&state.db)
    .await?;
    Ok(ApiResponse::created(row))
}

pub async fn create_pos_product(
    State(state): State<AppState>,
    OwnerOnly(_auth, tenant): OwnerOnly,
    Json(req): Json<UpsertPosProductRequest>,
) -> Result<impl IntoResponse, AppError> {
    req.validate()?;
    let row: PosProductRow = sqlx::query_as(
        r#"
        INSERT INTO pos_products (tenant_id, branch_id, name, category, price_idr, stock, is_available)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING id, branch_id, name, category, price_idr, stock, is_available
        "#,
    )
    .bind(tenant.id())
    .bind(req.branch_id)
    .bind(req.name.trim())
    .bind(req.category.trim())
    .bind(req.price_idr)
    .bind(req.stock)
    .bind(req.is_available.unwrap_or(true))
    .fetch_one(&state.db)
    .await?;
    Ok(ApiResponse::created(row))
}

pub async fn create_pt_package(
    State(state): State<AppState>,
    OwnerOnly(_auth, tenant): OwnerOnly,
    Json(req): Json<UpsertPtPackageRequest>,
) -> Result<impl IntoResponse, AppError> {
    req.validate()?;
    let row: PtPackageRow = sqlx::query_as(
        r#"
        INSERT INTO pt_packages (tenant_id, name, session_count, price_idr, validity_days, commission_per_session_idr, is_available)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING id, name, session_count, price_idr, validity_days, commission_per_session_idr, is_available
        "#,
    )
    .bind(tenant.id())
    .bind(req.name.trim())
    .bind(req.session_count)
    .bind(req.price_idr)
    .bind(req.validity_days.unwrap_or(90))
    .bind(req.commission_per_session_idr.unwrap_or(0))
    .bind(req.is_available.unwrap_or(true))
    .fetch_one(&state.db)
    .await?;
    Ok(ApiResponse::created(row))
}

pub async fn create_challenge(
    State(state): State<AppState>,
    OwnerOnly(_auth, tenant): OwnerOnly,
    Json(req): Json<CreateChallengeRequest>,
) -> Result<impl IntoResponse, AppError> {
    req.validate()?;
    let row: ChallengeRow = sqlx::query_as(
        r#"
        INSERT INTO challenges (tenant_id, title, metric_type, target_count, reward_points, start_date, end_date)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING id, title, metric_type, target_count, reward_points, start_date, end_date, is_active
        "#,
    )
    .bind(tenant.id())
    .bind(req.title.trim())
    .bind(&req.metric_type)
    .bind(req.target_count)
    .bind(req.reward_points)
    .bind(req.start_date)
    .bind(req.end_date)
    .fetch_one(&state.db)
    .await?;
    Ok(ApiResponse::created(row))
}

pub async fn create_equipment(
    State(state): State<AppState>,
    OwnerOnly(_auth, tenant): OwnerOnly,
    Json(req): Json<UpsertEquipmentRequest>,
) -> Result<impl IntoResponse, AppError> {
    req.validate()?;
    let row: EquipmentRow = sqlx::query_as(
        r#"
        INSERT INTO gym_equipment (tenant_id, branch_id, name, serial_number, status)
        VALUES ($1, $2, $3, $4, COALESCE($5::equipment_status, 'operational'))
        RETURNING id, branch_id, name, serial_number, status::text AS status, last_serviced_at, next_service_due
        "#,
    )
    .bind(tenant.id())
    .bind(req.branch_id)
    .bind(req.name.trim())
    .bind(req.serial_number.as_deref())
    .bind(req.status.as_deref())
    .fetch_one(&state.db)
    .await?;
    Ok(ApiResponse::created(row))
}

pub async fn refund_transaction(
    State(state): State<AppState>,
    OwnerOnly(auth, tenant): OwnerOnly,
    Path(id): Path<Uuid>,
) -> Result<impl IntoResponse, AppError> {
    payment_service::refund_transaction(&state.db, tenant.id(), id).await?;
    audit_service::log_action(
        &state.db,
        Some(tenant.id()),
        Some(auth.user_id),
        "REFUND_TX",
        "transaction",
        Some(id),
        None,
        None,
    )
    .await?;
    Ok(ApiResponse::ok(serde_json::json!({ "refunded": true })))
}

pub async fn revenue_report(
    State(state): State<AppState>,
    OwnerOnly(_auth, tenant): OwnerOnly,
) -> Result<impl IntoResponse, AppError> {
    let (total_revenue_idr, total_tax_idr, transaction_count): (i64, i64, i64) = sqlx::query_as(
        r#"
        SELECT COALESCE(SUM(amount_idr), 0)::bigint,
               COALESCE(SUM(tax_idr), 0)::bigint,
               COUNT(*)
        FROM transactions
        WHERE tenant_id = $1 AND status = 'paid'
        "#,
    )
    .bind(tenant.id())
    .fetch_one(&state.db)
    .await?;

    Ok(ApiResponse::ok(RevenueReportResponse {
        total_revenue_idr,
        total_tax_idr,
        transaction_count,
    }))
}

pub async fn analytics_report(
    State(state): State<AppState>,
    OwnerOnly(_auth, tenant): OwnerOnly,
) -> Result<impl IntoResponse, AppError> {
    let active_members: i64 = sqlx::query_scalar(
        "SELECT COUNT(*) FROM member_subscriptions WHERE tenant_id = $1 AND status = 'active' AND end_date > NOW()",
    )
    .bind(tenant.id())
    .fetch_one(&state.db)
    .await?;

    let frozen_members: i64 = sqlx::query_scalar(
        "SELECT COUNT(*) FROM member_subscriptions WHERE tenant_id = $1 AND status = 'frozen'",
    )
    .bind(tenant.id())
    .fetch_one(&state.db)
    .await?;

    let expiring_in_7_days: i64 = sqlx::query_scalar(
        "SELECT COUNT(*) FROM member_subscriptions WHERE tenant_id = $1 AND status = 'active' AND end_date BETWEEN NOW() AND NOW() + INTERVAL '7 days'",
    )
    .bind(tenant.id())
    .fetch_one(&state.db)
    .await?;

    let checkins_last_30_days: i64 = sqlx::query_scalar(
        "SELECT COUNT(*) FROM check_in_logs WHERE tenant_id = $1 AND checked_in_at >= NOW() - INTERVAL '30 days'",
    )
    .bind(tenant.id())
    .fetch_one(&state.db)
    .await?;

    Ok(ApiResponse::ok(AnalyticsReportResponse {
        active_members,
        frozen_members,
        expiring_in_7_days,
        checkins_last_30_days,
    }))
}

pub async fn commissions_report(
    State(state): State<AppState>,
    OwnerOnly(_auth, tenant): OwnerOnly,
) -> Result<impl IntoResponse, AppError> {
    let rows: Vec<CommissionRow> = sqlx::query_as(
        r#"
        SELECT id, trainer_id, source_type, source_id, amount_idr, period_month, is_paid, created_at
        FROM trainer_commissions
        WHERE tenant_id = $1
        ORDER BY created_at DESC
        "#,
    )
    .bind(tenant.id())
    .fetch_all(&state.db)
    .await?;
    Ok(ApiResponse::ok(rows))
}

pub async fn export_revenue_csv(
    State(state): State<AppState>,
    OwnerOnly(_auth, tenant): OwnerOnly,
) -> Result<impl IntoResponse, AppError> {
    let rows: Vec<TransactionRow> = sqlx::query_as(
        r#"
        SELECT id, user_id, type::text AS type, discount_idr, tax_idr, service_fee_idr,
               amount_idr, method::text AS method, status::text AS status, created_at
        FROM transactions
        WHERE tenant_id = $1 AND status = 'paid'
        ORDER BY created_at DESC
        "#,
    )
    .bind(tenant.id())
    .fetch_all(&state.db)
    .await?;

    let csv_bytes = export_service::export_transactions_csv(&rows)?;
    Ok(([(header::CONTENT_TYPE, "text/csv")], csv_bytes))
}

pub async fn list_audit_logs(
    State(state): State<AppState>,
    OwnerOnly(_auth, tenant): OwnerOnly,
    Query(q): Query<PaginationQuery>,
) -> Result<impl IntoResponse, AppError> {
    let total: i64 =
        sqlx::query_scalar("SELECT COUNT(*) FROM audit_logs WHERE tenant_id = $1")
            .bind(tenant.id())
            .fetch_one(&state.db)
            .await?;

    let rows: Vec<AuditLogRow> = sqlx::query_as(
        r#"
        SELECT id, actor_id, action, entity_type, entity_id, metadata, created_at
        FROM audit_logs
        WHERE tenant_id = $1
        ORDER BY created_at DESC
        LIMIT $2 OFFSET $3
        "#,
    )
    .bind(tenant.id())
    .bind(q.per_page())
    .bind(q.offset())
    .fetch_all(&state.db)
    .await?;

    Ok(PaginatedResponse::new(rows, q.page(), q.per_page(), total))
}
