use axum::{
    extract::{Path, Query, State},
    response::IntoResponse,
    Json,
};
use serde::Deserialize;
use uuid::Uuid;
use validator::Validate;

use crate::{
    error::AppError,
    middleware::auth::StaffOrOwner,
    models::{
        operations::{
            CheckinLogRow, CheckinVerifyRequest, CheckoutRequest, CloseShiftRequest,
            CreateLeadRequest, EquipmentRow, LeadRow, ManualTransactionRequest, OpenShiftRequest,
            ShiftRow, UpdateLeadRequest,
        },
        trainer::{ClassAttendeeRow, CreateClassRequest},
        user::UserProfile,
    },
    response::{ApiResponse, PaginatedResponse, PaginationQuery},
    services::{audit_service, checkin_service, payment_service},
    state::AppState,
};

#[derive(Deserialize)]
pub struct MemberSearchQuery {
    pub search: Option<String>,
    pub page: Option<i64>,
    pub per_page: Option<i64>,
}

#[derive(Deserialize)]
pub struct OccupancyQuery {
    pub branch_id: Option<Uuid>,
}

#[derive(Deserialize)]
pub struct TrialCheckinRequest {
    pub qr_token: Uuid,
    pub branch_id: Option<Uuid>,
}

#[derive(Deserialize)]
pub struct UpdateEquipmentStatusRequest {
    pub status: String,
}

#[derive(Deserialize)]
pub struct UpdateTicketRequest {
    pub status: String,
}

pub async fn open_shift(
    State(state): State<AppState>,
    StaffOrOwner(auth, tenant): StaffOrOwner,
    Json(req): Json<OpenShiftRequest>,
) -> Result<impl IntoResponse, AppError> {
    let shift: ShiftRow = sqlx::query_as(
        r#"
        INSERT INTO cashier_shifts (tenant_id, branch_id, staff_id, opening_cash_idr, expected_cash_idr)
        VALUES ($1, $2, $3, $4, $4)
        RETURNING id, branch_id, staff_id, opening_cash_idr, expected_cash_idr, actual_cash_idr,
                  total_edc_idr, status::text AS status, opened_at, closed_at
        "#,
    )
    .bind(tenant.id())
    .bind(req.branch_id)
    .bind(auth.user_id)
    .bind(req.opening_cash_idr)
    .fetch_one(&state.db)
    .await?;
    Ok(ApiResponse::created(shift))
}

pub async fn close_shift(
    State(state): State<AppState>,
    StaffOrOwner(auth, tenant): StaffOrOwner,
    Json(req): Json<CloseShiftRequest>,
) -> Result<impl IntoResponse, AppError> {
    let shift: ShiftRow = sqlx::query_as(
        r#"
        UPDATE cashier_shifts
        SET actual_cash_idr = $3, notes = $4, status = 'closed', closed_at = NOW()
        WHERE tenant_id = $1 AND staff_id = $2 AND status = 'open'
        RETURNING id, branch_id, staff_id, opening_cash_idr, expected_cash_idr, actual_cash_idr,
                  total_edc_idr, status::text AS status, opened_at, closed_at
        "#,
    )
    .bind(tenant.id())
    .bind(auth.user_id)
    .bind(req.actual_cash_idr)
    .bind(req.notes.as_deref())
    .fetch_optional(&state.db)
    .await?
    .ok_or_else(|| AppError::NotFound("No open cashier shift found".to_string()))?;

    Ok(ApiResponse::ok(shift))
}

pub async fn verify_checkin(
    State(state): State<AppState>,
    StaffOrOwner(auth, tenant): StaffOrOwner,
    Json(req): Json<CheckinVerifyRequest>,
) -> Result<impl IntoResponse, AppError> {
    let res = checkin_service::verify_and_checkin(
        &state.db,
        tenant.id(),
        Some(auth.user_id),
        "qr_staff",
        req,
    )
    .await?;
    Ok(ApiResponse::ok(res))
}

pub async fn checkout(
    State(state): State<AppState>,
    StaffOrOwner(_auth, tenant): StaffOrOwner,
    Json(req): Json<CheckoutRequest>,
) -> Result<impl IntoResponse, AppError> {
    let row = checkin_service::checkout_member(&state.db, tenant.id(), req.member_id).await?;
    Ok(ApiResponse::ok(row))
}

pub async fn live_occupancy(
    State(state): State<AppState>,
    StaffOrOwner(_auth, tenant): StaffOrOwner,
    Query(q): Query<OccupancyQuery>,
) -> Result<impl IntoResponse, AppError> {
    let rows: Vec<CheckinLogRow> = sqlx::query_as(
        r#"
        SELECT id, branch_id, member_id, check_in_method, locker_number, checked_in_at, checked_out_at
        FROM check_in_logs
        WHERE tenant_id = $1 AND checked_out_at IS NULL
          AND ($2::uuid IS NULL OR branch_id = $2)
        ORDER BY checked_in_at DESC
        "#,
    )
    .bind(tenant.id())
    .bind(q.branch_id)
    .fetch_all(&state.db)
    .await?;

    Ok(ApiResponse::ok(serde_json::json!({
        "active_count": rows.len(),
        "checkins": rows
    })))
}

pub async fn trial_pass_checkin(
    State(state): State<AppState>,
    StaffOrOwner(_auth, tenant): StaffOrOwner,
    Json(req): Json<TrialCheckinRequest>,
) -> Result<impl IntoResponse, AppError> {
    let updated: Option<(Uuid, String)> = sqlx::query_as(
        r#"
        UPDATE trial_passes
        SET used_at = NOW(), branch_id = COALESCE($3, branch_id)
        WHERE tenant_id = $1 AND qr_token = $2 AND otp_verified = TRUE
          AND used_at IS NULL AND expires_at > NOW()
        RETURNING id, full_name
        "#,
    )
    .bind(tenant.id())
    .bind(req.qr_token)
    .bind(req.branch_id)
    .fetch_optional(&state.db)
    .await?;

    let (trial_id, full_name) = updated
        .ok_or_else(|| AppError::NotFound("Valid unused trial pass not found".to_string()))?;

    Ok(ApiResponse::ok(serde_json::json!({
        "trial_id": trial_id,
        "full_name": full_name,
        "checked_in": true
    })))
}

pub async fn search_members(
    State(state): State<AppState>,
    StaffOrOwner(_auth, tenant): StaffOrOwner,
    Query(q): Query<MemberSearchQuery>,
) -> Result<impl IntoResponse, AppError> {
    let pq = PaginationQuery {
        page: q.page,
        per_page: q.per_page,
    };
    let search = format!("%{}%", q.search.unwrap_or_default().trim());

    let total: i64 = sqlx::query_scalar(
        r#"
        SELECT COUNT(*) FROM users
        WHERE tenant_id = $1 AND role = 'member' AND deleted_at IS NULL
          AND (full_name ILIKE $2 OR email ILIKE $2 OR phone ILIKE $2)
        "#,
    )
    .bind(tenant.id())
    .bind(&search)
    .fetch_one(&state.db)
    .await?;

    let rows: Vec<crate::models::user::UserRow> = sqlx::query_as(
        r#"
        SELECT id, tenant_id, full_name, email, phone, avatar_url, password_hash, role,
               referral_code, is_active, deleted_at, created_at
        FROM users
        WHERE tenant_id = $1 AND role = 'member' AND deleted_at IS NULL
          AND (full_name ILIKE $2 OR email ILIKE $2 OR phone ILIKE $2)
        ORDER BY created_at DESC
        LIMIT $3 OFFSET $4
        "#,
    )
    .bind(tenant.id())
    .bind(&search)
    .bind(pq.per_page())
    .bind(pq.offset())
    .fetch_all(&state.db)
    .await?;

    let profiles: Vec<UserProfile> = rows.into_iter().map(Into::into).collect();
    Ok(PaginatedResponse::new(profiles, pq.page(), pq.per_page(), total))
}

pub async fn manual_transaction(
    State(state): State<AppState>,
    StaffOrOwner(auth, tenant): StaffOrOwner,
    Json(req): Json<ManualTransactionRequest>,
) -> Result<impl IntoResponse, AppError> {
    let row =
        payment_service::process_manual_transaction(&state.db, &tenant, auth.user_id, req).await?;
    audit_service::log_action(
        &state.db,
        Some(tenant.id()),
        Some(auth.user_id),
        "MANUAL_POS_TX",
        "transaction",
        Some(row.id),
        None,
        None,
    )
    .await?;
    Ok(ApiResponse::created(row))
}

pub async fn create_class(
    State(state): State<AppState>,
    StaffOrOwner(_auth, tenant): StaffOrOwner,
    Json(req): Json<CreateClassRequest>,
) -> Result<impl IntoResponse, AppError> {
    req.validate()?;
    let id: Uuid = sqlx::query_scalar(
        r#"
        INSERT INTO class_schedules (tenant_id, branch_id, title, trainer_id, instructor_name, class_fee_idr, start_time, end_time, max_capacity)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING id
        "#,
    )
    .bind(tenant.id())
    .bind(req.branch_id)
    .bind(req.title.trim())
    .bind(req.trainer_id)
    .bind(req.instructor_name.trim())
    .bind(req.class_fee_idr.unwrap_or(0))
    .bind(req.start_time)
    .bind(req.end_time)
    .bind(req.max_capacity)
    .fetch_one(&state.db)
    .await?;
    Ok(ApiResponse::created(serde_json::json!({ "id": id })))
}

pub async fn class_attendees(
    State(state): State<AppState>,
    StaffOrOwner(_auth, tenant): StaffOrOwner,
    Path(schedule_id): Path<Uuid>,
) -> Result<impl IntoResponse, AppError> {
    let rows: Vec<ClassAttendeeRow> = sqlx::query_as(
        r#"
        SELECT cb.member_id, u.full_name, cb.status::text AS status, cb.waitlist_position, cb.booked_at
        FROM class_bookings cb
        JOIN users u ON u.id = cb.member_id
        WHERE cb.tenant_id = $1 AND cb.schedule_id = $2
        ORDER BY cb.status ASC, cb.waitlist_position ASC NULLS LAST, cb.booked_at ASC
        "#,
    )
    .bind(tenant.id())
    .bind(schedule_id)
    .fetch_all(&state.db)
    .await?;
    Ok(ApiResponse::ok(rows))
}

pub async fn list_leads(
    State(state): State<AppState>,
    StaffOrOwner(_auth, tenant): StaffOrOwner,
) -> Result<impl IntoResponse, AppError> {
    let rows: Vec<LeadRow> = sqlx::query_as(
        r#"
        SELECT id, branch_id, full_name, phone, email, source, status::text AS status, notes, created_at
        FROM leads
        WHERE tenant_id = $1
        ORDER BY created_at DESC
        "#,
    )
    .bind(tenant.id())
    .fetch_all(&state.db)
    .await?;
    Ok(ApiResponse::ok(rows))
}

pub async fn create_lead(
    State(state): State<AppState>,
    StaffOrOwner(auth, tenant): StaffOrOwner,
    Json(req): Json<CreateLeadRequest>,
) -> Result<impl IntoResponse, AppError> {
    req.validate()?;
    let row: LeadRow = sqlx::query_as(
        r#"
        INSERT INTO leads (tenant_id, branch_id, full_name, phone, email, source, assigned_staff_id, notes)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING id, branch_id, full_name, phone, email, source, status::text AS status, notes, created_at
        "#,
    )
    .bind(tenant.id())
    .bind(req.branch_id)
    .bind(req.full_name.trim())
    .bind(req.phone.trim())
    .bind(req.email.as_deref())
    .bind(req.source.as_deref().unwrap_or("walk_in"))
    .bind(auth.user_id)
    .bind(req.notes.as_deref())
    .fetch_one(&state.db)
    .await?;
    Ok(ApiResponse::created(row))
}

pub async fn update_lead(
    State(state): State<AppState>,
    StaffOrOwner(_auth, tenant): StaffOrOwner,
    Path(id): Path<Uuid>,
    Json(req): Json<UpdateLeadRequest>,
) -> Result<impl IntoResponse, AppError> {
    let row: LeadRow = sqlx::query_as(
        r#"
        UPDATE leads
        SET status = COALESCE($3::lead_status, status),
            notes = COALESCE($4, notes)
        WHERE id = $1 AND tenant_id = $2
        RETURNING id, branch_id, full_name, phone, email, source, status::text AS status, notes, created_at
        "#,
    )
    .bind(id)
    .bind(tenant.id())
    .bind(req.status.as_deref())
    .bind(req.notes.as_deref())
    .fetch_optional(&state.db)
    .await?
    .ok_or_else(|| AppError::NotFound("Lead not found".to_string()))?;
    Ok(ApiResponse::ok(row))
}

pub async fn list_equipment(
    State(state): State<AppState>,
    StaffOrOwner(_auth, tenant): StaffOrOwner,
) -> Result<impl IntoResponse, AppError> {
    let rows: Vec<EquipmentRow> = sqlx::query_as(
        r#"
        SELECT id, branch_id, name, serial_number, status::text AS status, last_serviced_at, next_service_due
        FROM gym_equipment
        WHERE tenant_id = $1
        ORDER BY name ASC
        "#,
    )
    .bind(tenant.id())
    .fetch_all(&state.db)
    .await?;
    Ok(ApiResponse::ok(rows))
}

pub async fn update_equipment_status(
    State(state): State<AppState>,
    StaffOrOwner(_auth, tenant): StaffOrOwner,
    Path(id): Path<Uuid>,
    Json(req): Json<UpdateEquipmentStatusRequest>,
) -> Result<impl IntoResponse, AppError> {
    let row: EquipmentRow = sqlx::query_as(
        r#"
        UPDATE gym_equipment
        SET status = $3::equipment_status,
            last_serviced_at = CASE WHEN $3 = 'operational' THEN NOW() ELSE last_serviced_at END
        WHERE id = $1 AND tenant_id = $2
        RETURNING id, branch_id, name, serial_number, status::text AS status, last_serviced_at, next_service_due
        "#,
    )
    .bind(id)
    .bind(tenant.id())
    .bind(&req.status)
    .fetch_optional(&state.db)
    .await?
    .ok_or_else(|| AppError::NotFound("Equipment not found".to_string()))?;
    Ok(ApiResponse::ok(row))
}

pub async fn update_equipment_ticket(
    State(state): State<AppState>,
    StaffOrOwner(_auth, tenant): StaffOrOwner,
    Path(ticket_id): Path<Uuid>,
    Json(req): Json<UpdateTicketRequest>,
) -> Result<impl IntoResponse, AppError> {
    sqlx::query(
        r#"
        UPDATE equipment_tickets
        SET status = $3,
            resolved_at = CASE WHEN $3 = 'resolved' THEN NOW() ELSE resolved_at END
        WHERE id = $1 AND tenant_id = $2
        "#,
    )
    .bind(ticket_id)
    .bind(tenant.id())
    .bind(&req.status)
    .execute(&state.db)
    .await?;
    Ok(ApiResponse::ok(serde_json::json!({ "updated": true })))
}
