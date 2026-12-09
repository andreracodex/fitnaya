use axum::{extract::State, response::IntoResponse};
use serde::Serialize;
use utoipa::ToSchema;

use crate::{error::AppError, response::ApiResponse, state::AppState};

#[derive(Serialize, ToSchema)]
pub struct HealthStatus {
    pub status: String,
    pub database: String,
}

/// Health check endpoint verifying PostgreSQL connectivity.
#[utoipa::path(
    get,
    path = "/health",
    responses(
        (status = 200, description = "Service healthy", body = ApiResponse<HealthStatus>)
    ),
    tag = "System"
)]
pub async fn health_check(State(state): State<AppState>) -> Result<impl IntoResponse, AppError> {
    sqlx::query_scalar::<_, i32>("SELECT 1")
        .fetch_one(&state.db)
        .await?;

    Ok(ApiResponse::ok(HealthStatus {
        status: "ok".to_string(),
        database: "connected".to_string(),
    }))
}
