use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use serde_json::Value;
use utoipa::ToSchema;
use uuid::Uuid;
use validator::Validate;

#[derive(Debug, Serialize, sqlx::FromRow, ToSchema)]
pub struct BranchRow {
    pub id: Uuid,
    pub name: String,
    pub address: Option<String>,
    pub phone: Option<String>,
    pub is_active: bool,
}

#[derive(Debug, Deserialize, Validate, ToSchema)]
pub struct UpsertBranchRequest {
    #[validate(length(min = 2, max = 100))]
    pub name: String,
    pub address: Option<String>,
    pub phone: Option<String>,
    pub is_active: Option<bool>,
}

#[derive(Debug, Serialize, sqlx::FromRow, ToSchema)]
pub struct PosProductRow {
    pub id: Uuid,
    pub branch_id: Option<Uuid>,
    pub name: String,
    pub category: String,
    pub price_idr: i64,
    pub stock: i32,
    pub is_available: bool,
}

#[derive(Debug, Deserialize, Validate, ToSchema)]
pub struct UpsertPosProductRequest {
    pub branch_id: Option<Uuid>,
    #[validate(length(min = 2, max = 100))]
    pub name: String,
    pub category: String,
    pub price_idr: i64,
    pub stock: i32,
    pub is_available: Option<bool>,
}

#[derive(Debug, Deserialize, ToSchema)]
pub struct CheckinVerifyRequest {
    pub qr_token: Option<Uuid>,
    pub rfid_uid: Option<String>,
    pub branch_id: Option<Uuid>,
    pub locker_number: Option<String>,
}

#[derive(Debug, Deserialize, ToSchema)]
pub struct CheckoutRequest {
    pub member_id: Uuid,
}

#[derive(Debug, Serialize, sqlx::FromRow, ToSchema)]
pub struct CheckinLogRow {
    pub id: Uuid,
    pub branch_id: Option<Uuid>,
    pub member_id: Uuid,
    pub check_in_method: String,
    pub locker_number: Option<String>,
    pub checked_in_at: DateTime<Utc>,
    pub checked_out_at: Option<DateTime<Utc>>,
}

#[derive(Debug, Serialize, ToSchema)]
pub struct CheckinVerifyResponse {
    pub member_id: Uuid,
    pub full_name: String,
    pub subscription_end_date: Option<DateTime<Utc>>,
    pub locker_number: Option<String>,
    pub checked_in_at: DateTime<Utc>,
}

#[derive(Debug, Deserialize, ToSchema)]
pub struct OpenShiftRequest {
    pub branch_id: Uuid,
    pub opening_cash_idr: i64,
}

#[derive(Debug, Deserialize, ToSchema)]
pub struct CloseShiftRequest {
    pub actual_cash_idr: i64,
    pub notes: Option<String>,
}

#[derive(Debug, Serialize, sqlx::FromRow, ToSchema)]
pub struct ShiftRow {
    pub id: Uuid,
    pub branch_id: Uuid,
    pub staff_id: Uuid,
    pub opening_cash_idr: i64,
    pub expected_cash_idr: i64,
    pub actual_cash_idr: Option<i64>,
    pub total_edc_idr: i64,
    pub status: String,
    pub opened_at: DateTime<Utc>,
    pub closed_at: Option<DateTime<Utc>>,
}

#[derive(Debug, Deserialize, ToSchema)]
pub struct PosItemInput {
    pub product_id: Uuid,
    pub quantity: i32,
}

#[derive(Debug, Deserialize, ToSchema)]
pub struct ManualTransactionRequest {
    pub user_id: Uuid,
    pub branch_id: Option<Uuid>,
    pub r#type: String, // "subscription" | "freeze_fee" | "pt_package" | "pos_retail"
    pub method: String, // "cash" | "edc"
    pub plan_id: Option<Uuid>,
    pub pt_package_id: Option<Uuid>,
    #[allow(dead_code)]
    pub freeze_duration_days: Option<i32>,
    pub promo_code: Option<String>,
    pub items: Option<Vec<PosItemInput>>,
}

#[derive(Debug, Serialize, sqlx::FromRow, ToSchema)]
pub struct TransactionRow {
    pub id: Uuid,
    pub user_id: Uuid,
    pub r#type: String,
    pub discount_idr: i64,
    pub tax_idr: i64,
    pub service_fee_idr: i64,
    pub amount_idr: i64,
    pub method: String,
    pub status: String,
    pub created_at: DateTime<Utc>,
}

#[derive(Debug, Serialize, sqlx::FromRow, ToSchema)]
pub struct EquipmentRow {
    pub id: Uuid,
    pub branch_id: Uuid,
    pub name: String,
    pub serial_number: Option<String>,
    pub status: String,
    pub last_serviced_at: Option<DateTime<Utc>>,
    pub next_service_due: Option<DateTime<Utc>>,
}

#[derive(Debug, Deserialize, Validate, ToSchema)]
pub struct UpsertEquipmentRequest {
    pub branch_id: Uuid,
    #[validate(length(min = 2, max = 100))]
    pub name: String,
    pub serial_number: Option<String>,
    pub status: Option<String>,
}

#[derive(Debug, Deserialize, Validate, ToSchema)]
pub struct ReportEquipmentRequest {
    #[validate(length(min = 3))]
    pub description: String,
}

#[derive(Debug, Serialize, sqlx::FromRow, ToSchema)]
pub struct LeadRow {
    pub id: Uuid,
    pub branch_id: Option<Uuid>,
    pub full_name: String,
    pub phone: String,
    pub email: Option<String>,
    pub source: String,
    pub status: String,
    pub notes: Option<String>,
    pub created_at: DateTime<Utc>,
}

#[derive(Debug, Deserialize, Validate, ToSchema)]
pub struct CreateLeadRequest {
    pub branch_id: Option<Uuid>,
    #[validate(length(min = 2, max = 100))]
    pub full_name: String,
    #[validate(length(min = 8, max = 20))]
    pub phone: String,
    pub email: Option<String>,
    pub source: Option<String>,
    pub notes: Option<String>,
}

#[derive(Debug, Deserialize, ToSchema)]
pub struct UpdateLeadRequest {
    pub status: Option<String>,
    pub notes: Option<String>,
}

#[derive(Debug, Deserialize, Validate, ToSchema)]
pub struct TrialPassRequest {
    pub branch_id: Option<Uuid>,
    #[validate(length(min = 2, max = 100))]
    pub full_name: String,
    #[validate(length(min = 8, max = 20))]
    pub phone: String,
    pub email: Option<String>,
}

#[derive(Debug, Deserialize, ToSchema)]
pub struct VerifyTrialOtpRequest {
    pub trial_id: Uuid,
    pub otp_code: String,
}

#[derive(Debug, Serialize, sqlx::FromRow, ToSchema)]
pub struct AuditLogRow {
    pub id: Uuid,
    pub actor_id: Option<Uuid>,
    pub action: String,
    pub entity_type: String,
    pub entity_id: Option<Uuid>,
    pub metadata: Option<Value>,
    pub created_at: DateTime<Utc>,
}

#[derive(Debug, Deserialize, ToSchema)]
pub struct CreateStaffRequest {
    pub full_name: String,
    pub email: String,
    pub phone: String,
    pub password: String,
    pub role: String, // "staff" | "trainer"
}

#[derive(Debug, Deserialize, ToSchema)]
pub struct UpdateStaffStatusRequest {
    pub is_active: bool,
}

#[derive(Debug, Serialize, ToSchema)]
pub struct RevenueReportResponse {
    pub total_revenue_idr: i64,
    pub total_tax_idr: i64,
    pub transaction_count: i64,
}

#[derive(Debug, Serialize, ToSchema)]
pub struct AnalyticsReportResponse {
    pub active_members: i64,
    pub frozen_members: i64,
    pub expiring_in_7_days: i64,
    pub checkins_last_30_days: i64,
}
