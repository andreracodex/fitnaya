use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use utoipa::ToSchema;
use uuid::Uuid;
use validator::Validate;

#[derive(Debug, Serialize, sqlx::FromRow, ToSchema)]
pub struct MembershipPlanRow {
    pub id: Uuid,
    pub tenant_id: Uuid,
    pub branch_id: Option<Uuid>,
    pub is_all_branch: bool,
    pub name: String,
    pub description: Option<String>,
    pub duration_days: i32,
    pub price_idr: i64,
    pub max_members: i32,
    pub freeze_fee_idr: i64,
    pub max_freeze_days: i32,
    pub is_available: bool,
    pub created_at: DateTime<Utc>,
}

#[derive(Debug, Deserialize, Validate, ToSchema)]
pub struct UpsertPlanRequest {
    pub branch_id: Option<Uuid>,
    pub is_all_branch: Option<bool>,
    #[validate(length(min = 2, max = 100))]
    pub name: String,
    pub description: Option<String>,
    #[validate(range(min = 1))]
    pub duration_days: i32,
    #[validate(range(min = 0))]
    pub price_idr: i64,
    pub max_members: Option<i32>,
    pub freeze_fee_idr: Option<i64>,
    pub max_freeze_days: Option<i32>,
    pub is_available: Option<bool>,
}

#[derive(Debug, Serialize, sqlx::FromRow, ToSchema)]
pub struct SubscriptionRow {
    pub id: Uuid,
    pub plan_id: Uuid,
    pub plan_name: String,
    pub qr_token: Uuid,
    pub start_date: DateTime<Utc>,
    pub end_date: DateTime<Utc>,
    pub auto_renew: bool,
    pub status: String,
}

#[derive(Debug, Serialize, ToSchema)]
pub struct MemberDashboardResponse {
    pub active_subscription: Option<SubscriptionRow>,
    pub remaining_days: i64,
    pub pt_remaining_sessions: i64,
    pub loyalty_points: i32,
}

#[derive(Debug, Deserialize, ToSchema)]
pub struct SubscribeRequest {
    pub plan_id: Uuid,
    pub branch_id: Option<Uuid>,
    pub promo_code: Option<String>,
    #[allow(dead_code)]
    pub enable_auto_renew: Option<bool>,
}

#[derive(Debug, Deserialize, ToSchema)]
pub struct ToggleAutoRenewRequest {
    pub auto_renew: bool,
}

#[derive(Debug, Deserialize, ToSchema)]
pub struct UpgradePlanRequest {
    pub new_plan_id: Uuid,
    pub promo_code: Option<String>,
}

#[derive(Debug, Deserialize, ToSchema)]
pub struct AddSubMemberRequest {
    pub user_id: Uuid,
}

#[derive(Debug, Deserialize, Validate, ToSchema)]
pub struct FreezeRequest {
    #[validate(range(min = 1, max = 365))]
    pub duration_days: i32,
    pub reason: Option<String>,
}

#[derive(Debug, Serialize, sqlx::FromRow, ToSchema)]
pub struct FreezeRow {
    pub id: Uuid,
    pub subscription_id: Uuid,
    pub start_date: DateTime<Utc>,
    pub end_date: DateTime<Utc>,
    pub duration_days: i32,
    pub fee_idr: i64,
    pub reason: Option<String>,
    pub status: String,
    pub created_at: DateTime<Utc>,
}

#[derive(Debug, Serialize, ToSchema)]
pub struct PaymentCheckoutResponse {
    pub transaction_id: Uuid,
    pub subtotal_idr: i64,
    pub discount_idr: i64,
    pub tax_idr: i64,
    pub service_fee_idr: i64,
    pub total_amount_idr: i64,
    pub payment_url: String,
}

#[derive(Debug, Deserialize, Validate, ToSchema)]
pub struct UpsertPromoRequest {
    #[validate(length(min = 2, max = 50))]
    pub code: String,
    pub discount_percent: Option<i32>,
    pub discount_amount_idr: Option<i64>,
    pub max_uses: Option<i32>,
    pub valid_from: DateTime<Utc>,
    pub valid_until: DateTime<Utc>,
    pub is_active: Option<bool>,
}

#[derive(Debug, Serialize, sqlx::FromRow, ToSchema)]
pub struct PromoRow {
    pub id: Uuid,
    pub code: String,
    pub discount_percent: Option<i32>,
    pub discount_amount_idr: Option<i64>,
    pub max_uses: Option<i32>,
    pub used_count: i32,
    pub valid_from: DateTime<Utc>,
    pub valid_until: DateTime<Utc>,
    pub is_active: bool,
}
