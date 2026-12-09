use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use utoipa::ToSchema;
use uuid::Uuid;
use validator::Validate;

#[derive(Debug, Serialize, sqlx::FromRow, ToSchema)]
pub struct WorkoutGuideRow {
    pub id: Uuid,
    pub title: String,
    pub muscle_group: String,
    pub instructions: String,
    pub media_url: Option<String>,
}

#[derive(Debug, Serialize, ToSchema)]
pub struct LoyaltySummaryResponse {
    pub points_balance: i32,
    pub transactions: Vec<LoyaltyTxRow>,
}

#[derive(Debug, Serialize, sqlx::FromRow, ToSchema)]
pub struct LoyaltyTxRow {
    pub id: Uuid,
    pub r#type: String,
    pub points: i32,
    pub description: String,
    pub created_at: DateTime<Utc>,
}

#[derive(Debug, Deserialize, Validate, ToSchema)]
pub struct RedeemPointsRequest {
    #[validate(range(min = 1))]
    pub points: i32,
    #[validate(length(min = 2))]
    pub description: String,
}

#[derive(Debug, Serialize, sqlx::FromRow, ToSchema)]
pub struct ChallengeRow {
    pub id: Uuid,
    pub title: String,
    pub metric_type: String,
    pub target_count: i32,
    pub reward_points: i32,
    pub start_date: DateTime<Utc>,
    pub end_date: DateTime<Utc>,
    pub is_active: bool,
}

#[derive(Debug, Deserialize, Validate, ToSchema)]
pub struct CreateChallengeRequest {
    #[validate(length(min = 2, max = 120))]
    pub title: String,
    pub metric_type: String,
    #[validate(range(min = 1))]
    pub target_count: i32,
    #[validate(range(min = 1))]
    pub reward_points: i32,
    pub start_date: DateTime<Utc>,
    pub end_date: DateTime<Utc>,
}

#[derive(Debug, Deserialize, Validate, ToSchema)]
pub struct CreateReviewRequest {
    pub target_type: String, // "class" | "trainer"
    pub target_id: Uuid,
    #[validate(range(min = 1, max = 5))]
    pub rating: i16,
    pub comment: Option<String>,
}
