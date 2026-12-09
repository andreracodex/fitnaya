use axum::{
    extract::{Path, Query, State},
    http::header,
    response::IntoResponse,
    Json,
};
use chrono::Utc;
use serde::Serialize;
use uuid::Uuid;
use validator::Validate;

use crate::{
    error::AppError,
    middleware::auth::MemberOnly,
    models::{
        gamification::{ChallengeRow, CreateReviewRequest, LoyaltySummaryResponse, LoyaltyTxRow, RedeemPointsRequest},
        membership::{
            AddSubMemberRequest, FreezeRequest, FreezeRow, MemberDashboardResponse,
            PaymentCheckoutResponse, SubscribeRequest, SubscriptionRow, ToggleAutoRenewRequest,
            UpgradePlanRequest,
        },
        operations::{CheckinLogRow, ReportEquipmentRequest, TransactionRow},
        trainer::{
            BodyMetricRow, BookClassRequest, BookPtRequest, ClassScheduleRow, PtBalanceRow,
            RecordBodyMetricRequest, SubscribePtRequest,
        },
    },
    response::{ApiResponse, PaginatedResponse, PaginationQuery},
    services::{booking_service, export_service, freeze_service, payment_service, promo_service},
    state::AppState,
};

#[derive(Serialize)]
pub struct BookingStatusResponse {
    pub status: String,
}

pub async fn dashboard(
    State(state): State<AppState>,
    MemberOnly(auth, tenant): MemberOnly,
) -> Result<impl IntoResponse, AppError> {
    let sub: Option<SubscriptionRow> = sqlx::query_as(
        r#"
        SELECT ms.id, ms.plan_id, mp.name AS plan_name, ms.qr_token, ms.start_date,
               ms.end_date, ms.auto_renew, ms.status::text AS status
        FROM member_subscriptions ms
        JOIN membership_plans mp ON mp.id = ms.plan_id
        WHERE ms.tenant_id = $1 AND ms.user_id = $2
        ORDER BY ms.end_date DESC
        LIMIT 1
        "#,
    )
    .bind(tenant.id())
    .bind(auth.user_id)
    .fetch_optional(&state.db)
    .await?;

    let remaining_days = sub
        .as_ref()
        .map(|s| (s.end_date - Utc::now()).num_days().max(0))
        .unwrap_or(0);

    let pt_remaining: i64 = sqlx::query_scalar(
        r#"
        SELECT COALESCE(SUM(remaining_sessions), 0)::bigint
        FROM member_pt_balances
        WHERE tenant_id = $1 AND member_id = $2 AND expires_at > NOW()
        "#,
    )
    .bind(tenant.id())
    .bind(auth.user_id)
    .fetch_one(&state.db)
    .await?;

    let loyalty_points: i32 = sqlx::query_scalar::<_, Option<i32>>(
        "SELECT points_balance FROM loyalty_wallets WHERE user_id = $1",
    )
    .bind(auth.user_id)
    .fetch_optional(&state.db)
    .await?
    .flatten()
    .unwrap_or(0);

    Ok(ApiResponse::ok(MemberDashboardResponse {
        active_subscription: sub,
        remaining_days,
        pt_remaining_sessions: pt_remaining,
        loyalty_points,
    }))
}

pub async fn subscribe(
    State(state): State<AppState>,
    MemberOnly(auth, tenant): MemberOnly,
    Json(req): Json<SubscribeRequest>,
) -> Result<impl IntoResponse, AppError> {
    let res = payment_service::create_subscription_checkout(
        &state.db,
        &state.http,
        &state.config,
        &tenant,
        auth.user_id,
        req,
    )
    .await?;
    Ok(ApiResponse::created(res))
}

pub async fn toggle_auto_renew(
    State(state): State<AppState>,
    MemberOnly(auth, tenant): MemberOnly,
    Json(req): Json<ToggleAutoRenewRequest>,
) -> Result<impl IntoResponse, AppError> {
    sqlx::query(
        r#"
        UPDATE member_subscriptions
        SET auto_renew = $3
        WHERE tenant_id = $1 AND user_id = $2 AND status = 'active'
        "#,
    )
    .bind(tenant.id())
    .bind(auth.user_id)
    .bind(req.auto_renew)
    .execute(&state.db)
    .await?;
    Ok(ApiResponse::ok(serde_json::json!({ "auto_renew": req.auto_renew })))
}

pub async fn upgrade_plan(
    State(state): State<AppState>,
    MemberOnly(auth, tenant): MemberOnly,
    Json(req): Json<UpgradePlanRequest>,
) -> Result<impl IntoResponse, AppError> {
    let res = payment_service::create_upgrade_checkout(
        &state.db,
        &state.http,
        &state.config,
        &tenant,
        auth.user_id,
        req,
    )
    .await?;
    Ok(ApiResponse::created(res))
}

pub async fn add_sub_member(
    State(state): State<AppState>,
    MemberOnly(auth, tenant): MemberOnly,
    Json(req): Json<AddSubMemberRequest>,
) -> Result<impl IntoResponse, AppError> {
    let mut tx = state.db.begin().await?;
    let sub: Option<(Uuid, i32)> = sqlx::query_as(
        r#"
        SELECT ms.id, mp.max_members
        FROM member_subscriptions ms
        JOIN membership_plans mp ON mp.id = ms.plan_id
        WHERE ms.tenant_id = $1 AND ms.user_id = $2 AND ms.status = 'active'
        ORDER BY ms.end_date DESC
        LIMIT 1
        "#,
    )
    .bind(tenant.id())
    .bind(auth.user_id)
    .fetch_optional(&mut *tx)
    .await?;

    let (sub_id, max_members) =
        sub.ok_or_else(|| AppError::BadRequest("No active subscription found".into()))?;

    let current_count: i64 =
        sqlx::query_scalar("SELECT COUNT(*) FROM subscription_members WHERE subscription_id = $1")
            .bind(sub_id)
            .fetch_one(&mut *tx)
            .await?;

    // Primary holder counts as 1
    if current_count + 1 >= max_members as i64 {
        return Err(AppError::BadRequest("Family/Corporate member limit reached".into()));
    }

    sqlx::query(
        "INSERT INTO subscription_members (tenant_id, subscription_id, user_id) VALUES ($1, $2, $3)",
    )
    .bind(tenant.id())
    .bind(sub_id)
    .bind(req.user_id)
    .execute(&mut *tx)
    .await?;

    tx.commit().await?;
    Ok(ApiResponse::created(serde_json::json!({ "added": true })))
}

pub async fn remove_sub_member(
    State(state): State<AppState>,
    MemberOnly(auth, tenant): MemberOnly,
    Path(target_user_id): Path<Uuid>,
) -> Result<impl IntoResponse, AppError> {
    sqlx::query(
        r#"
        DELETE FROM subscription_members sm
        USING member_subscriptions ms
        WHERE sm.subscription_id = ms.id
          AND ms.tenant_id = $1 AND ms.user_id = $2 AND sm.user_id = $3
        "#,
    )
    .bind(tenant.id())
    .bind(auth.user_id)
    .bind(target_user_id)
    .execute(&state.db)
    .await?;
    Ok(ApiResponse::ok(serde_json::json!({ "removed": true })))
}

pub async fn request_freeze(
    State(state): State<AppState>,
    MemberOnly(auth, tenant): MemberOnly,
    Json(req): Json<FreezeRequest>,
) -> Result<impl IntoResponse, AppError> {
    req.validate()?;
    let res = freeze_service::request_freeze(
        &state.db,
        &state.http,
        &state.config,
        &tenant,
        auth.user_id,
        req,
    )
    .await?;
    Ok(ApiResponse::created(res))
}

pub async fn list_freezes(
    State(state): State<AppState>,
    MemberOnly(auth, tenant): MemberOnly,
) -> Result<impl IntoResponse, AppError> {
    let rows: Vec<FreezeRow> = sqlx::query_as(
        r#"
        SELECT id, subscription_id, start_date, end_date, duration_days, fee_idr, reason,
               status::text AS status, created_at
        FROM membership_freezes
        WHERE tenant_id = $1 AND user_id = $2
        ORDER BY created_at DESC
        "#,
    )
    .bind(tenant.id())
    .bind(auth.user_id)
    .fetch_all(&state.db)
    .await?;
    Ok(ApiResponse::ok(rows))
}

pub async fn list_checkins(
    State(state): State<AppState>,
    MemberOnly(auth, tenant): MemberOnly,
    Query(q): Query<PaginationQuery>,
) -> Result<impl IntoResponse, AppError> {
    let total: i64 = sqlx::query_scalar(
        "SELECT COUNT(*) FROM check_in_logs WHERE tenant_id = $1 AND member_id = $2",
    )
    .bind(tenant.id())
    .bind(auth.user_id)
    .fetch_one(&state.db)
    .await?;

    let rows: Vec<CheckinLogRow> = sqlx::query_as(
        r#"
        SELECT id, branch_id, member_id, check_in_method, locker_number, checked_in_at, checked_out_at
        FROM check_in_logs
        WHERE tenant_id = $1 AND member_id = $2
        ORDER BY checked_in_at DESC
        LIMIT $3 OFFSET $4
        "#,
    )
    .bind(tenant.id())
    .bind(auth.user_id)
    .bind(q.per_page())
    .bind(q.offset())
    .fetch_all(&state.db)
    .await?;

    Ok(PaginatedResponse::new(rows, q.page(), q.per_page(), total))
}

pub async fn list_transactions(
    State(state): State<AppState>,
    MemberOnly(auth, tenant): MemberOnly,
    Query(q): Query<PaginationQuery>,
) -> Result<impl IntoResponse, AppError> {
    let total: i64 = sqlx::query_scalar(
        "SELECT COUNT(*) FROM transactions WHERE tenant_id = $1 AND user_id = $2",
    )
    .bind(tenant.id())
    .bind(auth.user_id)
    .fetch_one(&state.db)
    .await?;

    let rows: Vec<TransactionRow> = sqlx::query_as(
        r#"
        SELECT id, user_id, type::text AS type, discount_idr, tax_idr, service_fee_idr,
               amount_idr, method::text AS method, status::text AS status, created_at
        FROM transactions
        WHERE tenant_id = $1 AND user_id = $2
        ORDER BY created_at DESC
        LIMIT $3 OFFSET $4
        "#,
    )
    .bind(tenant.id())
    .bind(auth.user_id)
    .bind(q.per_page())
    .bind(q.offset())
    .fetch_all(&state.db)
    .await?;

    Ok(PaginatedResponse::new(rows, q.page(), q.per_page(), total))
}

pub async fn download_invoice_pdf(
    State(state): State<AppState>,
    MemberOnly(auth, tenant): MemberOnly,
    Path(tx_id): Path<Uuid>,
) -> Result<impl IntoResponse, AppError> {
    let row: TransactionRow = sqlx::query_as(
        r#"
        SELECT id, user_id, type::text AS type, discount_idr, tax_idr, service_fee_idr,
               amount_idr, method::text AS method, status::text AS status, created_at
        FROM transactions
        WHERE id = $1 AND tenant_id = $2 AND user_id = $3
        "#,
    )
    .bind(tx_id)
    .bind(tenant.id())
    .bind(auth.user_id)
    .fetch_optional(&state.db)
    .await?
    .ok_or_else(|| AppError::NotFound("Transaction not found".to_string()))?;

    let pdf_bytes = export_service::generate_invoice_pdf(&tenant.0.gym_name, &row)?;
    Ok((
        [(header::CONTENT_TYPE, "application/pdf")],
        pdf_bytes,
    ))
}

pub async fn list_classes(
    State(state): State<AppState>,
    MemberOnly(_auth, tenant): MemberOnly,
) -> Result<impl IntoResponse, AppError> {
    let rows: Vec<ClassScheduleRow> = sqlx::query_as(
        r#"
        SELECT cs.id, cs.branch_id, cs.title, cs.trainer_id, cs.instructor_name,
               cs.start_time, cs.end_time, cs.max_capacity,
               COUNT(cb.id) FILTER (WHERE cb.status = 'booked') AS booked_count
        FROM class_schedules cs
        LEFT JOIN class_bookings cb ON cb.schedule_id = cs.id
        WHERE cs.tenant_id = $1 AND cs.start_time > NOW()
        GROUP BY cs.id
        ORDER BY cs.start_time ASC
        "#,
    )
    .bind(tenant.id())
    .fetch_all(&state.db)
    .await?;
    Ok(ApiResponse::ok(rows))
}

pub async fn book_class(
    State(state): State<AppState>,
    MemberOnly(auth, tenant): MemberOnly,
    Path(schedule_id): Path<Uuid>,
    Json(req): Json<BookClassRequest>,
) -> Result<impl IntoResponse, AppError> {
    let status = booking_service::book_class(
        &state.db,
        tenant.id(),
        schedule_id,
        auth.user_id,
        req.join_waitlist.unwrap_or(false),
    )
    .await?;
    Ok(ApiResponse::created(BookingStatusResponse { status }))
}

pub async fn cancel_class_booking(
    State(state): State<AppState>,
    MemberOnly(auth, tenant): MemberOnly,
    Path(schedule_id): Path<Uuid>,
) -> Result<impl IntoResponse, AppError> {
    booking_service::cancel_class_booking(&state.db, tenant.id(), schedule_id, auth.user_id)
        .await?;
    Ok(ApiResponse::ok(serde_json::json!({ "cancelled": true })))
}

pub async fn subscribe_pt(
    State(state): State<AppState>,
    MemberOnly(auth, tenant): MemberOnly,
    Json(req): Json<SubscribePtRequest>,
) -> Result<impl IntoResponse, AppError> {
    tenant.require_feature("pt_module")?;
    let mut tx = state.db.begin().await?;
    let (pkg_name, price_idr): (String, i64) = sqlx::query_as(
        "SELECT name, price_idr FROM pt_packages WHERE id = $1 AND tenant_id = $2 AND is_available = TRUE",
    )
    .bind(req.pt_package_id)
    .bind(tenant.id())
    .fetch_optional(&mut *tx)
    .await?
    .ok_or_else(|| AppError::NotFound("PT package not found".to_string()))?;

    let customer_email: String =
        sqlx::query_scalar("SELECT email FROM users WHERE id = $1")
            .bind(auth.user_id)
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
        INSERT INTO transactions (tenant_id, user_id, pt_package_id, promo_id, type, discount_idr, tax_idr, service_fee_idr, amount_idr, method, status)
        VALUES ($1, $2, $3, $4, 'pt_package', $5, $6, $7, $8, 'online_gateway', 'pending')
        RETURNING id
        "#,
    )
    .bind(tenant.id())
    .bind(auth.user_id)
    .bind(req.pt_package_id)
    .bind(breakdown.promo_id)
    .bind(breakdown.discount_idr)
    .bind(breakdown.tax_idr)
    .bind(breakdown.service_fee_idr)
    .bind(breakdown.total_amount_idr)
    .fetch_one(&mut *tx)
    .await?;

    let payment_url = payment_service::create_gateway_invoice(
        &state.http,
        &state.config,
        tx_id,
        breakdown.total_amount_idr,
        &format!("PT Package: {pkg_name}"),
        &customer_email,
    )
    .await?;

    sqlx::query("UPDATE transactions SET external_reference = $2 WHERE id = $1")
        .bind(tx_id)
        .bind(format!("FIT-{tx_id}"))
        .execute(&mut *tx)
        .await?;

    tx.commit().await?;
    Ok(ApiResponse::created(PaymentCheckoutResponse {
        transaction_id: tx_id,
        subtotal_idr: price_idr,
        discount_idr: breakdown.discount_idr,
        tax_idr: breakdown.tax_idr,
        service_fee_idr: breakdown.service_fee_idr,
        total_amount_idr: breakdown.total_amount_idr,
        payment_url,
    }))
}

pub async fn list_pt_balances(
    State(state): State<AppState>,
    MemberOnly(auth, tenant): MemberOnly,
) -> Result<impl IntoResponse, AppError> {
    tenant.require_feature("pt_module")?;
    let rows: Vec<PtBalanceRow> = sqlx::query_as(
        r#"
        SELECT id, package_id, trainer_id, remaining_sessions, expires_at
        FROM member_pt_balances
        WHERE tenant_id = $1 AND member_id = $2 AND expires_at > NOW()
        ORDER BY expires_at ASC
        "#,
    )
    .bind(tenant.id())
    .bind(auth.user_id)
    .fetch_all(&state.db)
    .await?;
    Ok(ApiResponse::ok(rows))
}

pub async fn book_pt(
    State(state): State<AppState>,
    MemberOnly(auth, tenant): MemberOnly,
    Json(req): Json<BookPtRequest>,
) -> Result<impl IntoResponse, AppError> {
    tenant.require_feature("pt_module")?;
    let row = booking_service::book_pt_session(&state.db, tenant.id(), auth.user_id, req).await?;
    Ok(ApiResponse::created(row))
}

pub async fn cancel_pt_booking(
    State(state): State<AppState>,
    MemberOnly(auth, tenant): MemberOnly,
    Path(booking_id): Path<Uuid>,
) -> Result<impl IntoResponse, AppError> {
    sqlx::query(
        r#"
        UPDATE pt_bookings
        SET status = 'cancelled'
        WHERE id = $1 AND tenant_id = $2 AND member_id = $3 AND status = 'scheduled'
        "#,
    )
    .bind(booking_id)
    .bind(tenant.id())
    .bind(auth.user_id)
    .execute(&state.db)
    .await?;
    Ok(ApiResponse::ok(serde_json::json!({ "cancelled": true })))
}

pub async fn list_metrics(
    State(state): State<AppState>,
    MemberOnly(auth, tenant): MemberOnly,
) -> Result<impl IntoResponse, AppError> {
    let rows: Vec<BodyMetricRow> = sqlx::query_as(
        r#"
        SELECT id, member_id, weight_kg, height_cm, body_fat_pct, muscle_mass_kg, photo_url, notes, recorded_at
        FROM body_metrics
        WHERE tenant_id = $1 AND member_id = $2
        ORDER BY recorded_at DESC
        "#,
    )
    .bind(tenant.id())
    .bind(auth.user_id)
    .fetch_all(&state.db)
    .await?;
    Ok(ApiResponse::ok(rows))
}

pub async fn record_metrics(
    State(state): State<AppState>,
    MemberOnly(auth, tenant): MemberOnly,
    Json(req): Json<RecordBodyMetricRequest>,
) -> Result<impl IntoResponse, AppError> {
    let row: BodyMetricRow = sqlx::query_as(
        r#"
        INSERT INTO body_metrics (tenant_id, member_id, recorded_by_user_id, weight_kg, height_cm, body_fat_pct, muscle_mass_kg, photo_url, notes)
        VALUES ($1, $2, $2, $3, $4, $5, $6, $7, $8)
        RETURNING id, member_id, weight_kg, height_cm, body_fat_pct, muscle_mass_kg, photo_url, notes, recorded_at
        "#,
    )
    .bind(tenant.id())
    .bind(auth.user_id)
    .bind(req.weight_kg)
    .bind(req.height_cm)
    .bind(req.body_fat_pct)
    .bind(req.muscle_mass_kg)
    .bind(req.photo_url.as_deref())
    .bind(req.notes.as_deref())
    .fetch_one(&state.db)
    .await?;
    Ok(ApiResponse::created(row))
}

pub async fn get_loyalty(
    State(state): State<AppState>,
    MemberOnly(auth, tenant): MemberOnly,
) -> Result<impl IntoResponse, AppError> {
    let balance: i32 = sqlx::query_scalar::<_, Option<i32>>(
        "SELECT points_balance FROM loyalty_wallets WHERE user_id = $1",
    )
    .bind(auth.user_id)
    .fetch_optional(&state.db)
    .await?
    .flatten()
    .unwrap_or(0);

    let transactions: Vec<LoyaltyTxRow> = sqlx::query_as(
        r#"
        SELECT id, type::text AS type, points, description, created_at
        FROM loyalty_transactions
        WHERE tenant_id = $1 AND user_id = $2
        ORDER BY created_at DESC
        LIMIT 50
        "#,
    )
    .bind(tenant.id())
    .bind(auth.user_id)
    .fetch_all(&state.db)
    .await?;

    Ok(ApiResponse::ok(LoyaltySummaryResponse {
        points_balance: balance,
        transactions,
    }))
}

pub async fn redeem_loyalty(
    State(state): State<AppState>,
    MemberOnly(auth, tenant): MemberOnly,
    Json(req): Json<RedeemPointsRequest>,
) -> Result<impl IntoResponse, AppError> {
    req.validate()?;
    let mut tx = state.db.begin().await?;

    let new_balance: Option<i32> = sqlx::query_scalar(
        r#"
        UPDATE loyalty_wallets
        SET points_balance = points_balance - $2, updated_at = NOW()
        WHERE user_id = $1 AND points_balance >= $2
        RETURNING points_balance
        "#,
    )
    .bind(auth.user_id)
    .bind(req.points)
    .fetch_optional(&mut *tx)
    .await?;

    let new_balance = new_balance
        .ok_or_else(|| AppError::BadRequest("Insufficient loyalty points".to_string()))?;

    sqlx::query(
        r#"
        INSERT INTO loyalty_transactions (tenant_id, user_id, type, points, description)
        VALUES ($1, $2, 'redeemed', $3, $4)
        "#,
    )
    .bind(tenant.id())
    .bind(auth.user_id)
    .bind(-req.points)
    .bind(req.description.trim())
    .execute(&mut *tx)
    .await?;

    tx.commit().await?;
    Ok(ApiResponse::ok(serde_json::json!({ "points_balance": new_balance })))
}

pub async fn list_challenges(
    State(state): State<AppState>,
    MemberOnly(_auth, tenant): MemberOnly,
) -> Result<impl IntoResponse, AppError> {
    let rows: Vec<ChallengeRow> = sqlx::query_as(
        "SELECT id, title, metric_type, target_count, reward_points, start_date, end_date, is_active FROM challenges WHERE tenant_id = $1 AND is_active = TRUE ORDER BY end_date ASC",
    )
    .bind(tenant.id())
    .fetch_all(&state.db)
    .await?;
    Ok(ApiResponse::ok(rows))
}

pub async fn join_challenge(
    State(state): State<AppState>,
    MemberOnly(auth, tenant): MemberOnly,
    Path(challenge_id): Path<Uuid>,
) -> Result<impl IntoResponse, AppError> {
    sqlx::query(
        "INSERT INTO challenge_participants (tenant_id, challenge_id, user_id) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING",
    )
    .bind(tenant.id())
    .bind(challenge_id)
    .bind(auth.user_id)
    .execute(&state.db)
    .await?;
    Ok(ApiResponse::created(serde_json::json!({ "joined": true })))
}

pub async fn create_review(
    State(state): State<AppState>,
    MemberOnly(auth, tenant): MemberOnly,
    Json(req): Json<CreateReviewRequest>,
) -> Result<impl IntoResponse, AppError> {
    req.validate()?;
    sqlx::query(
        "INSERT INTO reviews (tenant_id, member_id, target_type, target_id, rating, comment) VALUES ($1, $2, $3, $4, $5, $6)",
    )
    .bind(tenant.id())
    .bind(auth.user_id)
    .bind(&req.target_type)
    .bind(req.target_id)
    .bind(req.rating)
    .bind(req.comment.as_deref())
    .execute(&state.db)
    .await?;
    Ok(ApiResponse::created(serde_json::json!({ "submitted": true })))
}

pub async fn report_equipment(
    State(state): State<AppState>,
    MemberOnly(auth, tenant): MemberOnly,
    Path(equipment_id): Path<Uuid>,
    Json(req): Json<ReportEquipmentRequest>,
) -> Result<impl IntoResponse, AppError> {
    req.validate()?;
    sqlx::query(
        "INSERT INTO equipment_tickets (tenant_id, equipment_id, reported_by_user_id, description) VALUES ($1, $2, $3, $4)",
    )
    .bind(tenant.id())
    .bind(equipment_id)
    .bind(auth.user_id)
    .bind(req.description.trim())
    .execute(&state.db)
    .await?;
    Ok(ApiResponse::created(serde_json::json!({ "reported": true })))
}
