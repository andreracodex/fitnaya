use moka::future::Cache;
use reqwest::Client;
use serde::{Deserialize, Serialize};
use serde_json::Value;
use sqlx::PgPool;
use std::time::Duration;
use uuid::Uuid;

use crate::config::Config;

/// Cached tenant configuration resolved from Host/Subdomain or Custom Domain.
#[derive(Clone, Debug, Serialize, Deserialize, sqlx::FromRow)]
pub struct CachedTenant {
    pub id: Uuid,
    pub slug: String,
    pub custom_domain: Option<String>,
    pub gym_name: String,
    pub logo_url: Option<String>,
    pub favicon_url: Option<String>,
    pub primary_color: String,
    pub secondary_color: String,
    pub tax_percent: rust_decimal::Decimal,
    pub service_fee_idr: i64,
    pub status: String,
    pub feature_flags: Value,
}

/// Shared application state injected into Axum handlers & extractors.
#[derive(Clone)]
pub struct AppState {
    pub db: PgPool,
    pub config: Config,
    pub http: Client,
    pub tenant_cache: Cache<String, CachedTenant>,
}

impl AppState {
    pub fn new(db: PgPool, config: Config) -> Self {
        let tenant_cache = Cache::builder()
            .max_capacity(1_000)
            .time_to_live(Duration::from_secs(300))
            .build();

        let http = Client::builder()
            .timeout(Duration::from_secs(15))
            .build()
            .expect("Failed to build HTTP client");

        Self {
            db,
            config,
            http,
            tenant_cache,
        }
    }
}
