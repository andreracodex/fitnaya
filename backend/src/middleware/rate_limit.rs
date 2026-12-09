use axum::Router;
use std::sync::Arc;
use tower_governor::{
    governor::GovernorConfigBuilder, key_extractor::SmartIpKeyExtractor, GovernorLayer,
};

use crate::state::AppState;

/// Apply rate limiting to sensitive auth/verification routes (burst 10, 1 req / 2s per IP).
pub fn apply_auth_rate_limit(router: Router<AppState>) -> Router<AppState> {
    let config = Arc::new(
        GovernorConfigBuilder::default()
            .per_second(2)
            .burst_size(10)
            .key_extractor(SmartIpKeyExtractor)
            .finish()
            .expect("Failed to build rate-limiter config"),
    );

    router.layer(GovernorLayer::new(config))
}
