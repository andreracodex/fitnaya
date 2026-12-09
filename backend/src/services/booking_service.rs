use chrono::{DateTime, Datelike, Duration, Utc};
use sqlx::PgPool;
use uuid::Uuid;

use crate::{
    error::AppError,
    models::trainer::{BookPtRequest, PtBookingRow},
};

/// Book a gym class with `SELECT ... FOR UPDATE` concurrency safety and waitlist support.
pub async fn book_class(
    db: &PgPool,
    tenant_id: Uuid,
    schedule_id: Uuid,
    member_id: Uuid,
    join_waitlist: bool,
) -> Result<String, AppError> {
    let mut tx = db.begin().await?;

    // Verify member has active (non-frozen) subscription
    let has_active: bool = sqlx::query_scalar(
        r#"
        SELECT EXISTS(
            SELECT 1 FROM member_subscriptions
            WHERE tenant_id = $1 AND user_id = $2 AND status = 'active' AND end_date > NOW()
        )
        "#,
    )
    .bind(tenant_id)
    .bind(member_id)
    .fetch_one(&mut *tx)
    .await?;

    if !has_active {
        return Err(AppError::Forbidden(
            "Active (non-frozen) membership required to book classes".to_string(),
        ));
    }

    // Lock schedule row to prevent overbooking race conditions
    let (max_capacity, start_time): (i32, DateTime<Utc>) = sqlx::query_as(
        "SELECT max_capacity, start_time FROM class_schedules WHERE tenant_id = $1 AND id = $2 FOR UPDATE",
    )
    .bind(tenant_id)
    .bind(schedule_id)
    .fetch_optional(&mut *tx)
    .await?
    .ok_or_else(|| AppError::NotFound("Class schedule not found".to_string()))?;

    if start_time <= Utc::now() {
        return Err(AppError::BadRequest("Class has already started".to_string()));
    }

    let booked_count: i64 = sqlx::query_scalar(
        "SELECT COUNT(*) FROM class_bookings WHERE schedule_id = $1 AND status = 'booked'",
    )
    .bind(schedule_id)
    .fetch_one(&mut *tx)
    .await?;

    let status = if booked_count < max_capacity as i64 {
        sqlx::query(
            r#"
            INSERT INTO class_bookings (tenant_id, schedule_id, member_id, status)
            VALUES ($1, $2, $3, 'booked')
            "#,
        )
        .bind(tenant_id)
        .bind(schedule_id)
        .bind(member_id)
        .execute(&mut *tx)
        .await?;
        "booked".to_string()
    } else if join_waitlist {
        let next_pos: i32 = sqlx::query_scalar::<_, Option<i32>>(
            "SELECT MAX(waitlist_position) FROM class_bookings WHERE schedule_id = $1 AND status = 'waitlisted'",
        )
        .bind(schedule_id)
        .fetch_one(&mut *tx)
        .await?
        .unwrap_or(0)
            + 1;

        sqlx::query(
            r#"
            INSERT INTO class_bookings (tenant_id, schedule_id, member_id, status, waitlist_position)
            VALUES ($1, $2, $3, 'waitlisted', $4)
            "#,
        )
        .bind(tenant_id)
        .bind(schedule_id)
        .bind(member_id)
        .bind(next_pos)
        .execute(&mut *tx)
        .await?;
        "waitlisted".to_string()
    } else {
        return Err(AppError::Conflict("Class capacity is full".to_string()));
    };

    tx.commit().await?;
    Ok(status)
}

/// Cancel a class booking (>= 2h before start) and auto-promote top waitlisted member.
pub async fn cancel_class_booking(
    db: &PgPool,
    tenant_id: Uuid,
    schedule_id: Uuid,
    member_id: Uuid,
) -> Result<(), AppError> {
    let mut tx = db.begin().await?;

    let start_time: DateTime<Utc> = sqlx::query_scalar(
        "SELECT start_time FROM class_schedules WHERE tenant_id = $1 AND id = $2 FOR UPDATE",
    )
    .bind(tenant_id)
    .bind(schedule_id)
    .fetch_optional(&mut *tx)
    .await?
    .ok_or_else(|| AppError::NotFound("Class schedule not found".to_string()))?;

    if start_time - Utc::now() < Duration::hours(2) {
        return Err(AppError::BadRequest(
            "Cancellation is only allowed at least 2 hours before class starts".to_string(),
        ));
    }

    let prev_status: Option<String> = sqlx::query_scalar(
        r#"
        UPDATE class_bookings
        SET status = 'cancelled', waitlist_position = NULL
        WHERE tenant_id = $1 AND schedule_id = $2 AND member_id = $3 AND status IN ('booked', 'waitlisted')
        RETURNING status::text
        "#,
    )
    .bind(tenant_id)
    .bind(schedule_id)
    .bind(member_id)
    .fetch_optional(&mut *tx)
    .await?;

    if prev_status.is_none() {
        return Err(AppError::NotFound("Active booking not found".to_string()));
    }

    // Auto-promote top waitlisted member if a booked slot was freed
    if prev_status.as_deref() == Some("booked") {
        sqlx::query(
            r#"
            UPDATE class_bookings
            SET status = 'booked', waitlist_position = NULL
            WHERE id = (
                SELECT id FROM class_bookings
                WHERE schedule_id = $1 AND status = 'waitlisted'
                ORDER BY waitlist_position ASC NULLS LAST, booked_at ASC
                LIMIT 1
            )
            "#,
        )
        .bind(schedule_id)
        .execute(&mut *tx)
        .await?;
    }

    tx.commit().await?;
    Ok(())
}

/// Book a 1-on-1 PT session after validating trainer availability.
pub async fn book_pt_session(
    db: &PgPool,
    tenant_id: Uuid,
    member_id: Uuid,
    req: BookPtRequest,
) -> Result<PtBookingRow, AppError> {
    let mut tx = db.begin().await?;

    let remaining: Option<i32> = sqlx::query_scalar(
        r#"
        SELECT remaining_sessions FROM member_pt_balances
        WHERE id = $1 AND tenant_id = $2 AND member_id = $3 AND expires_at > NOW()
        FOR UPDATE
        "#,
    )
    .bind(req.balance_id)
    .bind(tenant_id)
    .bind(member_id)
    .fetch_optional(&mut *tx)
    .await?;

    let remaining =
        remaining.ok_or_else(|| AppError::NotFound("Valid PT balance not found".to_string()))?;
    if remaining <= 0 {
        return Err(AppError::BadRequest("No remaining PT sessions".to_string()));
    }

    // Validate trainer availability on requested weekday & time if slots are configured
    let weekday = req.scheduled_at.weekday().num_days_from_sunday() as i16;
    let time = req.scheduled_at.time();
    let has_slots: bool = sqlx::query_scalar(
        "SELECT EXISTS(SELECT 1 FROM trainer_availabilities WHERE tenant_id = $1 AND trainer_id = $2)",
    )
    .bind(tenant_id)
    .bind(req.trainer_id)
    .fetch_one(&mut *tx)
    .await?;

    if has_slots {
        let available: bool = sqlx::query_scalar(
            r#"
            SELECT EXISTS(
                SELECT 1 FROM trainer_availabilities
                WHERE tenant_id = $1 AND trainer_id = $2 AND day_of_week = $3
                  AND is_available = TRUE AND start_time <= $4 AND end_time >= $4
            )
            "#,
        )
        .bind(tenant_id)
        .bind(req.trainer_id)
        .bind(weekday)
        .bind(time)
        .fetch_one(&mut *tx)
        .await?;

        if !available {
            return Err(AppError::BadRequest(
                "Trainer is not available at the requested time".to_string(),
            ));
        }
    }

    let booking: PtBookingRow = sqlx::query_as(
        r#"
        INSERT INTO pt_bookings (tenant_id, balance_id, member_id, trainer_id, scheduled_at, duration_minutes, notes)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING id, member_id, trainer_id, scheduled_at, duration_minutes, status::text AS status, notes
        "#,
    )
    .bind(tenant_id)
    .bind(req.balance_id)
    .bind(member_id)
    .bind(req.trainer_id)
    .bind(req.scheduled_at)
    .bind(req.duration_minutes.unwrap_or(60))
    .bind(req.notes.as_deref())
    .fetch_one(&mut *tx)
    .await?;

    tx.commit().await?;
    Ok(booking)
}

/// Complete a PT session, deduct remaining_sessions atomically, and record trainer commission.
pub async fn complete_pt_session(
    db: &PgPool,
    tenant_id: Uuid,
    trainer_id: Uuid,
    booking_id: Uuid,
) -> Result<(), AppError> {
    let mut tx = db.begin().await?;

    let balance_id: Option<Uuid> = sqlx::query_scalar(
        r#"
        UPDATE pt_bookings
        SET status = 'completed'
        WHERE id = $1 AND tenant_id = $2 AND trainer_id = $3 AND status = 'scheduled'
        RETURNING balance_id
        "#,
    )
    .bind(booking_id)
    .bind(tenant_id)
    .bind(trainer_id)
    .fetch_optional(&mut *tx)
    .await?;

    let balance_id = balance_id
        .ok_or_else(|| AppError::NotFound("Scheduled PT booking not found".to_string()))?;

    let package_id: Option<Uuid> = sqlx::query_scalar(
        r#"
        UPDATE member_pt_balances
        SET remaining_sessions = remaining_sessions - 1
        WHERE id = $1 AND remaining_sessions > 0
        RETURNING package_id
        "#,
    )
    .bind(balance_id)
    .fetch_optional(&mut *tx)
    .await?;

    let package_id = package_id
        .ok_or_else(|| AppError::BadRequest("Insufficient remaining PT sessions".to_string()))?;

    let commission: i64 = sqlx::query_scalar(
        "SELECT commission_per_session_idr FROM pt_packages WHERE id = $1",
    )
    .bind(package_id)
    .fetch_one(&mut *tx)
    .await?;

    if commission > 0 {
        let period_month = Utc::now().format("%Y-%m").to_string();
        sqlx::query(
            r#"
            INSERT INTO trainer_commissions (tenant_id, trainer_id, source_type, source_id, amount_idr, period_month)
            VALUES ($1, $2, 'pt_session', $3, $4, $5)
            "#,
        )
        .bind(tenant_id)
        .bind(trainer_id)
        .bind(booking_id)
        .bind(commission)
        .bind(period_month)
        .execute(&mut *tx)
        .await?;
    }

    tx.commit().await?;
    Ok(())
}
