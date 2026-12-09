use axum::{
    extract::FromRequestParts,
    http::{header::AUTHORIZATION, request::Parts},
};
use jsonwebtoken::{decode, DecodingKey, Validation};
use serde::{Deserialize, Serialize};
use uuid::Uuid;

use crate::{
    error::AppError,
    middleware::tenant::TenantContext,
    models::user::UserRole,
    state::AppState,
};

/// JWT Access Token Claims.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Claims {
    pub sub: Uuid,
    pub tenant_id: Option<Uuid>,
    pub role: UserRole,
    pub exp: usize,
    pub iat: usize,
}

/// Authenticated user extracted from `Authorization: Bearer <token>`.
#[derive(Debug, Clone)]
pub struct AuthUser {
    pub user_id: Uuid,
    pub tenant_id: Option<Uuid>,
    pub role: UserRole,
}

impl FromRequestParts<AppState> for AuthUser {
    type Rejection = AppError;

    async fn from_request_parts(
        parts: &mut Parts,
        state: &AppState,
    ) -> Result<Self, Self::Rejection> {
        let auth_header = parts
            .headers
            .get(AUTHORIZATION)
            .and_then(|v| v.to_str().ok())
            .ok_or_else(|| AppError::Unauthorized("Missing Authorization header".to_string()))?;

        let token = auth_header
            .strip_prefix("Bearer ")
            .ok_or_else(|| AppError::Unauthorized("Invalid Bearer token format".to_string()))?;

        let token_data = decode::<Claims>(
            token,
            &DecodingKey::from_secret(state.config.jwt_secret.as_bytes()),
            &Validation::default(),
        )
        .map_err(|_| AppError::Unauthorized("Invalid or expired access token".to_string()))?;

        Ok(AuthUser {
            user_id: token_data.claims.sub,
            tenant_id: token_data.claims.tenant_id,
            role: token_data.claims.role,
        })
    }
}

/// Extractor ensuring the user is a platform-level `SuperAdmin`.
#[derive(Debug, Clone)]
pub struct SuperAdminOnly(#[allow(dead_code)] pub AuthUser);

impl FromRequestParts<AppState> for SuperAdminOnly {
    type Rejection = AppError;

    async fn from_request_parts(
        parts: &mut Parts,
        state: &AppState,
    ) -> Result<Self, Self::Rejection> {
        let user = AuthUser::from_request_parts(parts, state).await?;
        if user.role != UserRole::SuperAdmin {
            return Err(AppError::Forbidden("SuperAdmin access required".to_string()));
        }
        Ok(SuperAdminOnly(user))
    }
}

/// Helper to verify a tenant-scoped user belongs to the resolved `TenantContext`.
async fn extract_tenant_user(
    parts: &mut Parts,
    state: &AppState,
) -> Result<(AuthUser, TenantContext), AppError> {
    let tenant = TenantContext::from_request_parts(parts, state).await?;
    let user = AuthUser::from_request_parts(parts, state).await?;

    if user.role != UserRole::SuperAdmin && user.tenant_id != Some(tenant.id()) {
        return Err(AppError::Forbidden(
            "User does not belong to this tenant".to_string(),
        ));
    }

    Ok((user, tenant))
}

/// RoleGuard: `Owner` only (within current tenant).
#[derive(Debug, Clone)]
pub struct OwnerOnly(pub AuthUser, pub TenantContext);

impl FromRequestParts<AppState> for OwnerOnly {
    type Rejection = AppError;

    async fn from_request_parts(
        parts: &mut Parts,
        state: &AppState,
    ) -> Result<Self, Self::Rejection> {
        let (user, tenant) = extract_tenant_user(parts, state).await?;
        if user.role != UserRole::Owner {
            return Err(AppError::Forbidden("Owner access required".to_string()));
        }
        Ok(OwnerOnly(user, tenant))
    }
}

/// RoleGuard: `Staff` or `Owner` (within current tenant).
#[derive(Debug, Clone)]
pub struct StaffOrOwner(pub AuthUser, pub TenantContext);

impl FromRequestParts<AppState> for StaffOrOwner {
    type Rejection = AppError;

    async fn from_request_parts(
        parts: &mut Parts,
        state: &AppState,
    ) -> Result<Self, Self::Rejection> {
        let (user, tenant) = extract_tenant_user(parts, state).await?;
        if !matches!(user.role, UserRole::Owner | UserRole::Staff) {
            return Err(AppError::Forbidden(
                "Staff or Owner access required".to_string(),
            ));
        }
        Ok(StaffOrOwner(user, tenant))
    }
}

/// RoleGuard: `Trainer`, `Staff`, or `Owner` (within current tenant).
#[derive(Debug, Clone)]
pub struct TrainerOrAbove(pub AuthUser, pub TenantContext);

impl FromRequestParts<AppState> for TrainerOrAbove {
    type Rejection = AppError;

    async fn from_request_parts(
        parts: &mut Parts,
        state: &AppState,
    ) -> Result<Self, Self::Rejection> {
        let (user, tenant) = extract_tenant_user(parts, state).await?;
        if !matches!(
            user.role,
            UserRole::Owner | UserRole::Staff | UserRole::Trainer
        ) {
            return Err(AppError::Forbidden("Trainer or above required".to_string()));
        }
        Ok(TrainerOrAbove(user, tenant))
    }
}

/// RoleGuard: `Member` only (within current tenant).
#[derive(Debug, Clone)]
pub struct MemberOnly(pub AuthUser, pub TenantContext);

impl FromRequestParts<AppState> for MemberOnly {
    type Rejection = AppError;

    async fn from_request_parts(
        parts: &mut Parts,
        state: &AppState,
    ) -> Result<Self, Self::Rejection> {
        let (user, tenant) = extract_tenant_user(parts, state).await?;
        if user.role != UserRole::Member {
            return Err(AppError::Forbidden("Member access required".to_string()));
        }
        Ok(MemberOnly(user, tenant))
    }
}
