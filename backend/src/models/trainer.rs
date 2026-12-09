use chrono::{DateTime, NaiveTime, Utc};
use rust_decimal::Decimal;
use serde::{Deserialize, Serialize};
use utoipa::ToSchema;
use uuid::Uuid;
use validator::Validate;

#[derive(Debug, Serialize, sqlx::FromRow, ToSchema)]
pub struct ClassScheduleRow {
    pub id: Uuid,
    pub branch_id: Option<Uuid>,
    pub title: String,
    pub trainer_id: Option<Uuid>,
    pub instructor_name: String,
    pub start_time: DateTime<Utc>,
    pub end_time: DateTime<Utc>,
    pub max_capacity: i32,
    pub booked_count: i64,
}

#[derive(Debug, Deserialize, Validate, ToSchema)]
pub struct CreateClassRequest {
    pub branch_id: Option<Uuid>,
    #[validate(length(min = 2, max = 100))]
    pub title: String,
    pub trainer_id: Option<Uuid>,
    pub instructor_name: String,
    pub class_fee_idr: Option<i64>,
    pub start_time: DateTime<Utc>,
    pub end_time: DateTime<Utc>,
    #[validate(range(min = 1))]
    pub max_capacity: i32,
}

#[derive(Debug, Deserialize, ToSchema)]
pub struct BookClassRequest {
    pub join_waitlist: Option<bool>,
}

#[derive(Debug, Serialize, sqlx::FromRow, ToSchema)]
pub struct ClassAttendeeRow {
    pub member_id: Uuid,
    pub full_name: String,
    pub status: String,
    pub waitlist_position: Option<i32>,
    pub booked_at: DateTime<Utc>,
}

#[derive(Debug, Serialize, sqlx::FromRow, ToSchema)]
pub struct PtPackageRow {
    pub id: Uuid,
    pub name: String,
    pub session_count: i32,
    pub price_idr: i64,
    pub validity_days: i32,
    pub commission_per_session_idr: i64,
    pub is_available: bool,
}

#[derive(Debug, Deserialize, Validate, ToSchema)]
pub struct UpsertPtPackageRequest {
    #[validate(length(min = 2, max = 100))]
    pub name: String,
    #[validate(range(min = 1))]
    pub session_count: i32,
    pub price_idr: i64,
    pub validity_days: Option<i32>,
    pub commission_per_session_idr: Option<i64>,
    pub is_available: Option<bool>,
}

#[derive(Debug, Deserialize, ToSchema)]
pub struct SubscribePtRequest {
    pub pt_package_id: Uuid,
    #[allow(dead_code)]
    pub trainer_id: Option<Uuid>,
    pub promo_code: Option<String>,
}

#[derive(Debug, Serialize, sqlx::FromRow, ToSchema)]
pub struct PtBalanceRow {
    pub id: Uuid,
    pub package_id: Uuid,
    pub trainer_id: Option<Uuid>,
    pub remaining_sessions: i32,
    pub expires_at: DateTime<Utc>,
}

#[derive(Debug, Deserialize, ToSchema)]
pub struct BookPtRequest {
    pub balance_id: Uuid,
    pub trainer_id: Uuid,
    pub scheduled_at: DateTime<Utc>,
    pub duration_minutes: Option<i32>,
    pub notes: Option<String>,
}

#[derive(Debug, Serialize, sqlx::FromRow, ToSchema)]
pub struct PtBookingRow {
    pub id: Uuid,
    pub member_id: Uuid,
    pub trainer_id: Uuid,
    pub scheduled_at: DateTime<Utc>,
    pub duration_minutes: i32,
    pub status: String,
    pub notes: Option<String>,
}

#[derive(Debug, Deserialize, ToSchema)]
pub struct AvailabilitySlotInput {
    pub day_of_week: i16,
    pub start_time: NaiveTime,
    pub end_time: NaiveTime,
    pub is_available: bool,
}

#[derive(Debug, Deserialize, ToSchema)]
pub struct UpdateAvailabilityRequest {
    pub slots: Vec<AvailabilitySlotInput>,
}

#[derive(Debug, Serialize, sqlx::FromRow, ToSchema)]
pub struct CommissionRow {
    pub id: Uuid,
    pub trainer_id: Uuid,
    pub source_type: String,
    pub source_id: Uuid,
    pub amount_idr: i64,
    pub period_month: String,
    pub is_paid: bool,
    pub created_at: DateTime<Utc>,
}

#[derive(Debug, Serialize, sqlx::FromRow, ToSchema)]
pub struct BodyMetricRow {
    pub id: Uuid,
    pub member_id: Uuid,
    #[schema(value_type = String)]
    pub weight_kg: Decimal,
    #[schema(value_type = Option<String>)]
    pub height_cm: Option<Decimal>,
    #[schema(value_type = Option<String>)]
    pub body_fat_pct: Option<Decimal>,
    #[schema(value_type = Option<String>)]
    pub muscle_mass_kg: Option<Decimal>,
    pub photo_url: Option<String>,
    pub notes: Option<String>,
    pub recorded_at: DateTime<Utc>,
}

#[derive(Debug, Deserialize, ToSchema)]
pub struct RecordBodyMetricRequest {
    #[schema(value_type = String)]
    pub weight_kg: Decimal,
    #[schema(value_type = Option<String>)]
    pub height_cm: Option<Decimal>,
    #[schema(value_type = Option<String>)]
    pub body_fat_pct: Option<Decimal>,
    #[schema(value_type = Option<String>)]
    pub muscle_mass_kg: Option<Decimal>,
    pub photo_url: Option<String>,
    pub notes: Option<String>,
}
