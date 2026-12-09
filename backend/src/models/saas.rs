use chrono::{DateTime, Utc};
use rust_decimal::Decimal;
use serde::{Deserialize, Serialize};
use serde_json::Value;
use utoipa::ToSchema;
use uuid::Uuid;
use validator::Validate;

#[derive(Debug, Serialize, sqlx::FromRow, ToSchema)]
pub struct SaasPlanRow {
    pub id: Uuid,
    pub name: String,
    pub price_idr: i64,
    pub max_branches: i32,
    pub max_members: Option<i32>,
    pub feature_flags: Value,
    pub is_active: bool,
    pub created_at: DateTime<Utc>,
}

#[derive(Debug, Deserialize, Validate, ToSchema)]
pub struct UpsertSaasPlanRequest {
    #[validate(length(min = 2, max = 80))]
    pub name: String,
    pub price_idr: i64,
    pub max_branches: i32,
    pub max_members: Option<i32>,
    pub feature_flags: Value,
    pub is_active: Option<bool>,
}

#[derive(Debug, Serialize, sqlx::FromRow, ToSchema)]
pub struct TenantRow {
    pub id: Uuid,
    pub saas_plan_id: Uuid,
    pub slug: String,
    pub custom_domain: Option<String>,
    pub gym_name: String,
    pub logo_url: Option<String>,
    pub primary_color: String,
    pub secondary_color: String,
    #[schema(value_type = String)]
    pub tax_percent: Decimal,
    pub service_fee_idr: i64,
    pub status: String,
    pub saas_expires_at: Option<DateTime<Utc>>,
    pub created_at: DateTime<Utc>,
}

#[derive(Debug, Deserialize, Validate, ToSchema)]
pub struct CreateTenantRequest {
    pub saas_plan_id: Uuid,
    #[validate(length(min = 2, max = 60))]
    pub slug: String,
    pub custom_domain: Option<String>,
    #[validate(length(min = 2, max = 120))]
    pub gym_name: String,
    pub owner_name: String,
    #[validate(email)]
    pub owner_email: String,
    pub owner_phone: String,
    #[validate(length(min = 8))]
    pub owner_password: String,
}

#[derive(Debug, Deserialize, ToSchema)]
pub struct UpdateTenantStatusRequest {
    pub status: String, // "active" | "suspended" | "trial"
}

#[derive(Debug, Deserialize, ToSchema)]
pub struct UpdateBrandingRequest {
    pub gym_name: Option<String>,
    pub logo_url: Option<String>,
    pub favicon_url: Option<String>,
    pub primary_color: Option<String>,
    pub secondary_color: Option<String>,
}

#[derive(Debug, Deserialize, ToSchema)]
pub struct UpdateBillingSettingsRequest {
    #[schema(value_type = String)]
    pub tax_percent: Decimal,
    pub service_fee_idr: i64,
}

#[derive(Debug, Serialize, ToSchema)]
pub struct PlatformReportResponse {
    pub total_tenants: i64,
    pub active_tenants: i64,
    pub total_members: i64,
    pub estimated_mrr_idr: i64,
}

#[derive(Debug, Clone, Serialize, Deserialize, ToSchema)]
pub struct HeroSlide {
    pub hours: String,
    pub kcal: String,
    pub poses: String,
    pub sets: String,
}

#[derive(Debug, Clone, Serialize, Deserialize, ToSchema)]
pub struct LandingHeroConfig {
    pub line1_before: String,
    pub line1_accent: String,
    pub line1_after: String,
    pub line2_before: String,
    pub line2_accent: String,
    pub line2_after: String,
    pub image_url: Option<String>,
    pub social_count: String,
    pub social_label: String,
    pub cta_label: String,
    pub cta_to: String,
    pub slides: Vec<HeroSlide>,
}

impl Default for LandingHeroConfig {
    fn default() -> Self {
        Self {
            line1_before: "Sculpt".to_string(),
            line1_accent: "Your".to_string(),
            line1_after: "Body,".to_string(),
            line2_before: "Elevate".to_string(),
            line2_accent: "Your".to_string(),
            line2_after: "Spirit".to_string(),
            image_url: None,
            social_count: "12k+".to_string(),
            social_label: "Happy Spirits".to_string(),
            cta_label: "Let's Start >>>".to_string(),
            cta_to: "/register".to_string(),
            slides: vec![
                HeroSlide {
                    hours: "1.5".to_string(),
                    kcal: "550".to_string(),
                    poses: "20".to_string(),
                    sets: "5".to_string(),
                },
                HeroSlide {
                    hours: "2.0".to_string(),
                    kcal: "720".to_string(),
                    poses: "24".to_string(),
                    sets: "6".to_string(),
                },
                HeroSlide {
                    hours: "1.0".to_string(),
                    kcal: "410".to_string(),
                    poses: "16".to_string(),
                    sets: "4".to_string(),
                },
            ],
        }
    }
}
