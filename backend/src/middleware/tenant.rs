use axum::{
    extract::FromRequestParts,
    http::{header::HOST, request::Parts},
};
use uuid::Uuid;

use crate::{
    error::AppError,
    state::{AppState, CachedTenant},
};

/// Resolved tenant context for the incoming request (via Host, X-Tenant-Slug, or SINGLE_TENANT_MODE).
#[derive(Clone, Debug)]
pub struct TenantContext(pub CachedTenant);

impl TenantContext {
    pub fn id(&self) -> Uuid {
        self.0.id
    }

    /// Check whether a boolean feature flag is enabled on the tenant's SaaS plan.
    pub fn require_feature(&self, flag: &str) -> Result<(), AppError> {
        let enabled = self
            .0
            .feature_flags
            .get(flag)
            .and_then(|v| v.as_bool())
            .unwrap_or(false);

        if !enabled {
            return Err(AppError::FeatureDisabled(flag.to_string()));
        }
        Ok(())
    }
}

/// Extract lookup key from headers (`X-Tenant-Slug` -> `Host` -> `DEFAULT_TENANT_SLUG`).
fn resolve_lookup_key(parts: &Parts, state: &AppState) -> (String, bool) {
    if state.config.single_tenant_mode {
        return (state.config.default_tenant_slug.clone(), true);
    }

    if let Some(slug) = parts
        .headers
        .get("x-tenant-slug")
        .and_then(|v| v.to_str().ok())
        .map(str::trim)
        .filter(|s| !s.is_empty())
    {
        return (slug.to_lowercase(), true);
    }

    if let Some(host_raw) = parts.headers.get(HOST).and_then(|v| v.to_str().ok()) {
        let host = host_raw.split(':').next().unwrap_or("").to_lowercase();
        if !host.is_empty() && host != "localhost" && host != "127.0.0.1" {
            // If subdomain like `goldgym.fitnaya.id` (3+ parts), try host first or slug.
            return (host, false);
        }
    }

    (state.config.default_tenant_slug.clone(), true)
}

impl FromRequestParts<AppState> for TenantContext {
    type Rejection = AppError;

    async fn from_request_parts(
        parts: &mut Parts,
        state: &AppState,
    ) -> Result<Self, Self::Rejection> {
        let (key, is_slug) = resolve_lookup_key(parts, state);

        if let Some(cached) = state.tenant_cache.get(&key).await {
            if cached.status == "suspended" {
                return Err(AppError::TenantSuspended);
            }
            return Ok(TenantContext(cached));
        }

        let subdomain_candidate = key.split('.').next().unwrap_or(&key).to_string();

        let row: Option<CachedTenant> = if is_slug {
            sqlx::query_as(
                r#"
                SELECT t.id, t.slug, t.custom_domain, t.gym_name, t.logo_url, t.favicon_url,
                       t.primary_color, t.secondary_color, t.tax_percent, t.service_fee_idr,
                       t.status::text AS status, sp.feature_flags
                FROM tenants t
                JOIN saas_plans sp ON sp.id = t.saas_plan_id
                WHERE t.slug = $1
                LIMIT 1
                "#,
            )
            .bind(&key)
            .fetch_optional(&state.db)
            .await?
        } else {
            sqlx::query_as(
                r#"
                SELECT t.id, t.slug, t.custom_domain, t.gym_name, t.logo_url, t.favicon_url,
                       t.primary_color, t.secondary_color, t.tax_percent, t.service_fee_idr,
                       t.status::text AS status, sp.feature_flags
                FROM tenants t
                JOIN saas_plans sp ON sp.id = t.saas_plan_id
                WHERE t.custom_domain = $1 OR t.slug = $2
                LIMIT 1
                "#,
            )
            .bind(&key)
            .bind(&subdomain_candidate)
            .fetch_optional(&state.db)
            .await?
        };

        let tenant = row.ok_or_else(|| AppError::NotFound("Tenant not found".to_string()))?;
        state.tenant_cache.insert(key, tenant.clone()).await;

        if tenant.status == "suspended" {
            return Err(AppError::TenantSuspended);
        }

        Ok(TenantContext(tenant))
    }
}
