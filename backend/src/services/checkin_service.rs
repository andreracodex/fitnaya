use chrono::{DateTime, Utc};
use sqlx::PgPool;
use uuid::Uuid;

use crate::{
    error::AppError,
    models::operations::{CheckinLogRow, CheckinVerifyRequest, CheckinVerifyResponse},
};

#[derive(sqlx::FromRow)]
struct SubCandidate {
    member_id: Uuid,
    full_name: String,
    end_date: DateTime<Utc>,
    status: String,
    is_all_branch: bool,
    plan_branch_id: Option<Uuid>,
}

/// Verify QR token or RFID UID for primary member, family sub-member, or trial pass and log check-in.
pub async fn verify_and_checkin(
    db: &PgPool,
    tenant_id: Uuid,
    staff_id: Option<Uuid>,
    method: &str,
    req: CheckinVerifyRequest,
) -> Result<CheckinVerifyResponse, AppError> {
    let mut tx = db.begin().await?;

    // 1. Try primary or family sub-member subscription by qr_token or rfid_uid
    let candidate: Option<SubCandidate> = if let Some(qr) = req.qr_token {
        sqlx::query_as(
            r#"
            SELECT ms.user_id AS member_id, u.full_name, ms.end_date, ms.status::text AS status,
                   mp.is_all_branch, mp.branch_id AS plan_branch_id
            FROM member_subscriptions ms
            JOIN users u ON u.id = ms.user_id
            JOIN membership_plans mp ON mp.id = ms.plan_id
            WHERE ms.tenant_id = $1 AND ms.qr_token = $2 AND u.deleted_at IS NULL
            UNION ALL
            SELECT sm.user_id AS member_id, u.full_name, ms.end_date, ms.status::text AS status,
                   mp.is_all_branch, mp.branch_id AS plan_branch_id
            FROM subscription_members sm
            JOIN member_subscriptions ms ON ms.id = sm.subscription_id
            JOIN users u ON u.id = sm.user_id
            JOIN membership_plans mp ON mp.id = ms.plan_id
            WHERE sm.tenant_id = $1 AND sm.qr_token = $2 AND u.deleted_at IS NULL
            LIMIT 1
            "#,
        )
        .bind(tenant_id)
        .bind(qr)
        .fetch_optional(&mut *tx)
        .await?
    } else if let Some(rfid) = req.rfid_uid.as_deref() {
        sqlx::query_as(
            r#"
            SELECT u.id AS member_id, u.full_name, ms.end_date, ms.status::text AS status,
                   mp.is_all_branch, mp.branch_id AS plan_branch_id
            FROM users u
            JOIN member_subscriptions ms ON ms.user_id = u.id
            JOIN membership_plans mp ON mp.id = ms.plan_id
            WHERE u.tenant_id = $1 AND u.rfid_uid = $2 AND u.deleted_at IS NULL
            ORDER BY ms.end_date DESC
            LIMIT 1
            "#,
        )
        .bind(tenant_id)
        .bind(rfid.trim())
        .fetch_optional(&mut *tx)
        .await?
    } else {
        return Err(AppError::BadRequest(
            "qr_token or rfid_uid is required".to_string(),
        ));
    };

    let sub = candidate
        .ok_or_else(|| AppError::NotFound("Active membership not found for token".to_string()))?;

    if sub.status == "frozen" {
        return Err(AppError::Forbidden(
            "Membership is currently frozen".to_string(),
        ));
    }
    if sub.status != "active" || sub.end_date <= Utc::now() {
        return Err(AppError::Forbidden(
            "Membership is expired or inactive".to_string(),
        ));
    }
    if !sub.is_all_branch {
        if let (Some(req_b), Some(plan_b)) = (req.branch_id, sub.plan_branch_id) {
            if req_b != plan_b {
                return Err(AppError::Forbidden(
                    "Membership is not valid for this branch".to_string(),
                ));
            }
        }
    }

    let checked_in_at: DateTime<Utc> = sqlx::query_scalar(
        r#"
        INSERT INTO check_in_logs (tenant_id, branch_id, member_id, verified_by_staff_id, check_in_method, locker_number)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING checked_in_at
        "#,
    )
    .bind(tenant_id)
    .bind(req.branch_id)
    .bind(sub.member_id)
    .bind(staff_id)
    .bind(method)
    .bind(req.locker_number.as_deref())
    .fetch_one(&mut *tx)
    .await?;

    tx.commit().await?;

    Ok(CheckinVerifyResponse {
        member_id: sub.member_id,
        full_name: sub.full_name,
        subscription_end_date: Some(sub.end_date),
        locker_number: req.locker_number,
        checked_in_at,
    })
}

/// Mark member's latest open check-in as checked out.
pub async fn checkout_member(
    db: &PgPool,
    tenant_id: Uuid,
    member_id: Uuid,
) -> Result<CheckinLogRow, AppError> {
    let row: CheckinLogRow = sqlx::query_as(
        r#"
        UPDATE check_in_logs
        SET checked_out_at = NOW()
        WHERE id = (
            SELECT id FROM check_in_logs
            WHERE tenant_id = $1 AND member_id = $2 AND checked_out_at IS NULL
            ORDER BY checked_in_at DESC
            LIMIT 1
        )
        RETURNING id, branch_id, member_id, check_in_method, locker_number, checked_in_at, checked_out_at
        "#,
    )
    .bind(tenant_id)
    .bind(member_id)
    .fetch_optional(db)
    .await?
    .ok_or_else(|| AppError::NotFound("No active check-in found for member".to_string()))?;

    Ok(row)
}
