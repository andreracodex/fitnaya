use axum::{
    extract::{Multipart, State},
    response::IntoResponse,
};
use serde::Serialize;
use utoipa::ToSchema;
use uuid::Uuid;

use crate::{
    error::AppError,
    middleware::{auth::AuthUser, tenant::TenantContext},
    response::ApiResponse,
    services::storage_service,
    state::AppState,
};

#[derive(Serialize, ToSchema)]
pub struct UploadMediaResponse {
    pub url: String,
    pub object_key: String,
    pub content_type: String,
}

/// Upload image/video media to S3/MinIO (max 10 MB, JPEG/PNG/WebP/MP4).
#[utoipa::path(
    post,
    path = "/api/uploads/media",
    responses((status = 201, body = ApiResponse<UploadMediaResponse>)),
    security(("bearer_auth" = [])),
    tag = "Media"
)]
pub async fn upload_media(
    State(state): State<AppState>,
    tenant: TenantContext,
    _auth: AuthUser,
    mut multipart: Multipart,
) -> Result<impl IntoResponse, AppError> {
    let mut folder = "general".to_string();
    let mut file_bytes: Option<Vec<u8>> = None;
    let mut content_type: Option<String> = None;

    while let Some(field) = multipart
        .next_field()
        .await
        .map_err(|e| AppError::BadRequest(format!("Invalid multipart form: {e}")))?
    {
        match field.name() {
            Some("folder") => {
                if let Ok(text) = field.text().await {
                    let clean: String = text
                        .chars()
                        .filter(|c| c.is_ascii_alphanumeric() || *c == '-' || *c == '_')
                        .collect();
                    if !clean.is_empty() {
                        folder = clean;
                    }
                }
            }
            Some("file") => {
                content_type = field.content_type().map(|s| s.to_string());
                let data = field
                    .bytes()
                    .await
                    .map_err(|e| AppError::BadRequest(format!("Failed to read file bytes: {e}")))?;
                file_bytes = Some(data.to_vec());
            }
            _ => {}
        }
    }

    let bytes = file_bytes.ok_or_else(|| AppError::BadRequest("Missing 'file' field".to_string()))?;
    let mime = content_type.unwrap_or_else(|| "application/octet-stream".to_string());
    let ext = storage_service::validate_media_upload(&mime, &bytes)?;

    let object_key = format!("{}/{}/{}.{}", tenant.id(), folder, Uuid::new_v4(), ext);
    let url = storage_service::upload_object(
        &state.http,
        &state.config,
        &object_key,
        &mime,
        bytes,
    )
    .await?;

    Ok(ApiResponse::created(UploadMediaResponse {
        url,
        object_key,
        content_type: mime,
    }))
}
