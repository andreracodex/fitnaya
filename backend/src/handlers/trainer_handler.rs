use axum::{
    extract::{Path, State},
    response::IntoResponse,
    Json,
};
use uuid::Uuid;

use crate::{
    error::AppError,
    middleware::auth::TrainerOrAbove,
    models::trainer::{
        BodyMetricRow, ClassScheduleRow, CommissionRow, PtBookingRow, RecordBodyMetricRequest,
        UpdateAvailabilityRequest,
    },
    response::ApiResponse,
    services::booking_service,
    state::AppState,
};

pub async fn update_availability(
    State(state): State<AppState>,
    TrainerOrAbove(auth, tenant): TrainerOrAbove,
    Json(req): Json<UpdateAvailabilityRequest>,
) -> Result<impl IntoResponse, AppError> {
    let mut tx = state.db.begin().await?;
    sqlx::query("DELETE FROM trainer_availabilities WHERE tenant_id = $1 AND trainer_id = $2")
        .bind(tenant.id())
        .bind(auth.user_id)
        .execute(&mut *tx)
        .await?;

    for slot in req.slots {
        sqlx::query(
            r#"
            INSERT INTO trainer_availabilities (tenant_id, trainer_id, day_of_week, start_time, end_time, is_available)
            VALUES ($1, $2, $3, $4, $5, $6)
            "#,
        )
        .bind(tenant.id())
        .bind(auth.user_id)
        .bind(slot.day_of_week)
        .bind(slot.start_time)
        .bind(slot.end_time)
        .bind(slot.is_available)
        .execute(&mut *tx)
        .await?;
    }

    tx.commit().await?;
    Ok(ApiResponse::ok(serde_json::json!({ "updated": true })))
}

pub async fn list_commissions(
    State(state): State<AppState>,
    TrainerOrAbove(auth, tenant): TrainerOrAbove,
) -> Result<impl IntoResponse, AppError> {
    let rows: Vec<CommissionRow> = sqlx::query_as(
        r#"
        SELECT id, trainer_id, source_type, source_id, amount_idr, period_month, is_paid, created_at
        FROM trainer_commissions
        WHERE tenant_id = $1 AND trainer_id = $2
        ORDER BY created_at DESC
        "#,
    )
    .bind(tenant.id())
    .bind(auth.user_id)
    .fetch_all(&state.db)
    .await?;
    Ok(ApiResponse::ok(rows))
}

pub async fn list_my_classes(
    State(state): State<AppState>,
    TrainerOrAbove(auth, tenant): TrainerOrAbove,
) -> Result<impl IntoResponse, AppError> {
    let rows: Vec<ClassScheduleRow> = sqlx::query_as(
        r#"
        SELECT cs.id, cs.branch_id, cs.title, cs.trainer_id, cs.instructor_name,
               cs.start_time, cs.end_time, cs.max_capacity,
               COUNT(cb.id) FILTER (WHERE cb.status = 'booked') AS booked_count
        FROM class_schedules cs
        LEFT JOIN class_bookings cb ON cb.schedule_id = cs.id
        WHERE cs.tenant_id = $1 AND cs.trainer_id = $2
        GROUP BY cs.id
        ORDER BY cs.start_time DESC
        "#,
    )
    .bind(tenant.id())
    .bind(auth.user_id)
    .fetch_all(&state.db)
    .await?;
    Ok(ApiResponse::ok(rows))
}

pub async fn mark_class_attended(
    State(state): State<AppState>,
    TrainerOrAbove(_auth, tenant): TrainerOrAbove,
    Path((schedule_id, member_id)): Path<(Uuid, Uuid)>,
) -> Result<impl IntoResponse, AppError> {
    sqlx::query(
        r#"
        UPDATE class_bookings
        SET status = 'attended'
        WHERE tenant_id = $1 AND schedule_id = $2 AND member_id = $3 AND status = 'booked'
        "#,
    )
    .bind(tenant.id())
    .bind(schedule_id)
    .bind(member_id)
    .execute(&state.db)
    .await?;
    Ok(ApiResponse::ok(serde_json::json!({ "attended": true })))
}

pub async fn list_pt_bookings(
    State(state): State<AppState>,
    TrainerOrAbove(auth, tenant): TrainerOrAbove,
) -> Result<impl IntoResponse, AppError> {
    tenant.require_feature("pt_module")?;
    let rows: Vec<PtBookingRow> = sqlx::query_as(
        r#"
        SELECT id, member_id, trainer_id, scheduled_at, duration_minutes, status::text AS status, notes
        FROM pt_bookings
        WHERE tenant_id = $1 AND trainer_id = $2
        ORDER BY scheduled_at DESC
        "#,
    )
    .bind(tenant.id())
    .bind(auth.user_id)
    .fetch_all(&state.db)
    .await?;
    Ok(ApiResponse::ok(rows))
}

pub async fn complete_pt_booking(
    State(state): State<AppState>,
    TrainerOrAbove(auth, tenant): TrainerOrAbove,
    Path(booking_id): Path<Uuid>,
) -> Result<impl IntoResponse, AppError> {
    tenant.require_feature("pt_module")?;
    booking_service::complete_pt_session(&state.db, tenant.id(), auth.user_id, booking_id).await?;
    Ok(ApiResponse::ok(serde_json::json!({ "completed": true })))
}

pub async fn record_member_metrics(
    State(state): State<AppState>,
    TrainerOrAbove(auth, tenant): TrainerOrAbove,
    Path(member_id): Path<Uuid>,
    Json(req): Json<RecordBodyMetricRequest>,
) -> Result<impl IntoResponse, AppError> {
    let row: BodyMetricRow = sqlx::query_as(
        r#"
        INSERT INTO body_metrics (tenant_id, member_id, recorded_by_user_id, weight_kg, height_cm, body_fat_pct, muscle_mass_kg, photo_url, notes)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING id, member_id, weight_kg, height_cm, body_fat_pct, muscle_mass_kg, photo_url, notes, recorded_at
        "#,
    )
    .bind(tenant.id())
    .bind(member_id)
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
