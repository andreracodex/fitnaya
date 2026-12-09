mod config;
mod error;
mod handlers;
mod middleware;
mod models;
mod response;
mod services;
mod state;

use axum::{
    routing::{delete, get, patch, post, put},
    Router,
};
use sqlx::postgres::PgPoolOptions;
use std::net::SocketAddr;
use tower_http::{cors::CorsLayer, trace::TraceLayer};
use tracing_subscriber::{layer::SubscriberExt, util::SubscriberInitExt};
use utoipa::{
    openapi::security::{HttpAuthScheme, HttpBuilder, SecurityScheme},
    Modify, OpenApi,
};
use utoipa_swagger_ui::SwaggerUi;

use crate::{
    config::Config,
    handlers::{
        admin_handler, auth_handler, gate_handler, health_handler, member_handler, public_handler,
        staff_handler, superadmin_handler, trainer_handler, upload_handler, webhook_handler,
    },
    middleware::rate_limit::apply_auth_rate_limit,
    services::{auth_service, scheduler_service},
    state::AppState,
};

struct SecurityAddon;

impl Modify for SecurityAddon {
    fn modify(&self, openapi: &mut utoipa::openapi::OpenApi) {
        if let Some(components) = openapi.components.as_mut() {
            components.add_security_scheme(
                "bearer_auth",
                SecurityScheme::Http(
                    HttpBuilder::new()
                        .scheme(HttpAuthScheme::Bearer)
                        .bearer_format("JWT")
                        .build(),
                ),
            );
        }
    }
}

#[derive(OpenApi)]
#[openapi(
    paths(
        health_handler::health_check,
        auth_handler::get_tenant_config,
        auth_handler::register,
        auth_handler::login,
        auth_handler::refresh,
        auth_handler::logout,
        auth_handler::me,
        auth_handler::update_profile,
        auth_handler::change_password,
        auth_handler::forgot_password,
        auth_handler::reset_password,
        auth_handler::record_consent,
        auth_handler::delete_account,
        upload_handler::upload_media,
    ),
    modifiers(&SecurityAddon),
    tags(
        (name = "System", description = "Health & system endpoints"),
        (name = "Public", description = "Public white-label configuration & catalogs"),
        (name = "Auth", description = "Authentication, profile & UU PDP account management")
    )
)]
struct ApiDoc;

async fn shutdown_signal() {
    let _ = tokio::signal::ctrl_c().await;
    tracing::info!("Shutdown signal received, draining active connections...");
}

#[tokio::main]
async fn main() -> anyhow::Result<()> {
    dotenvy::dotenv().ok();

    tracing_subscriber::registry()
        .with(
            tracing_subscriber::EnvFilter::try_from_default_env()
                .unwrap_or_else(|_| "info,fitnaya_backend=debug".into()),
        )
        .with(tracing_subscriber::fmt::layer())
        .init();

    let config = Config::from_env().map_err(|e| anyhow::anyhow!(e))?;

    let pool = PgPoolOptions::new()
        .max_connections(20)
        .connect(&config.database_url)
        .await?;

    sqlx::migrate!("./migrations").run(&pool).await?;
    auth_service::seed_defaults(&pool, &config).await?;
    if std::env::args().any(|a| a == "--seed-demo") {
        auth_service::seed_demo(&pool, &config).await?;
    }

    let state = AppState::new(pool.clone(), config.clone());
    scheduler_service::spawn_background_scheduler(pool, state.http.clone(), config.clone());

    let rate_limited_routes = apply_auth_rate_limit(
        Router::new()
            .route("/api/auth/register", post(auth_handler::register))
            .route("/api/auth/login", post(auth_handler::login))
            .route("/api/auth/forgot-password", post(auth_handler::forgot_password))
            .route("/api/trial-pass/request", post(public_handler::request_trial_pass))
            .route("/api/trial-pass/verify-otp", post(public_handler::verify_trial_otp))
            .route("/api/ops/checkin/verify", post(staff_handler::verify_checkin)),
    );

    let app = Router::new()
        // System & Public
        .route("/health", get(health_handler::health_check))
        .route("/api/public/tenant-config", get(auth_handler::get_tenant_config))
        .route("/api/public/saas-plans", get(public_handler::list_saas_plans))
        .route("/api/public/hero", get(public_handler::get_landing_hero))
        .route("/api/public/cms/{section}", get(public_handler::get_cms_section))
        .route("/api/plans", get(public_handler::list_plans))
        .route("/api/pt-packages", get(public_handler::list_pt_packages))
        .route("/api/pos/products", get(public_handler::list_pos_products))
        .route("/api/workouts", get(public_handler::list_workouts))
        // Gate & Webhook
        .route("/api/gate/checkin", post(gate_handler::gate_checkin))
        .route("/api/gate/checkout", post(gate_handler::gate_checkout))
        .route("/api/webhooks/payment", post(webhook_handler::handle_payment_webhook))
        // Auth & Profile
        .route("/api/auth/refresh", post(auth_handler::refresh))
        .route("/api/auth/logout", post(auth_handler::logout))
        .route("/api/auth/reset-password", post(auth_handler::reset_password))
        .route("/api/auth/me", get(auth_handler::me))
        .route("/api/auth/profile", patch(auth_handler::update_profile))
        .route("/api/auth/change-password", patch(auth_handler::change_password))
        .route("/api/auth/consent", post(auth_handler::record_consent))
        .route("/api/auth/account", delete(auth_handler::delete_account))
        .route("/api/uploads/media", post(upload_handler::upload_media))
        // Member
        .route("/api/member/dashboard", get(member_handler::dashboard))
        .route("/api/member/subscribe", post(member_handler::subscribe))
        .route("/api/member/subscription/auto-renew", patch(member_handler::toggle_auto_renew))
        .route("/api/member/subscription/upgrade", post(member_handler::upgrade_plan))
        .route("/api/member/subscription/members", post(member_handler::add_sub_member))
        .route("/api/member/subscription/members/{user_id}", delete(member_handler::remove_sub_member))
        .route("/api/member/subscription/freeze", post(member_handler::request_freeze))
        .route("/api/member/subscription/freezes", get(member_handler::list_freezes))
        .route("/api/member/checkins", get(member_handler::list_checkins))
        .route("/api/member/transactions", get(member_handler::list_transactions))
        .route("/api/member/transactions/{id}/invoice.pdf", get(member_handler::download_invoice_pdf))
        .route("/api/member/classes", get(member_handler::list_classes))
        .route(
            "/api/member/classes/{schedule_id}/book",
            post(member_handler::book_class).delete(member_handler::cancel_class_booking),
        )
        .route("/api/member/pt/subscribe", post(member_handler::subscribe_pt))
        .route("/api/member/pt/balances", get(member_handler::list_pt_balances))
        .route("/api/member/pt/bookings", post(member_handler::book_pt))
        .route("/api/member/pt/bookings/{id}", delete(member_handler::cancel_pt_booking))
        .route(
            "/api/member/metrics",
            get(member_handler::list_metrics).post(member_handler::record_metrics),
        )
        .route("/api/member/loyalty", get(member_handler::get_loyalty))
        .route("/api/member/loyalty/redeem", post(member_handler::redeem_loyalty))
        .route("/api/member/challenges", get(member_handler::list_challenges))
        .route("/api/member/challenges/{id}/join", post(member_handler::join_challenge))
        .route("/api/member/reviews", post(member_handler::create_review))
        .route("/api/member/equipment/{id}/report", post(member_handler::report_equipment))
        // Operational (Staff & Owner)
        .route("/api/ops/shifts/open", post(staff_handler::open_shift))
        .route("/api/ops/shifts/close", post(staff_handler::close_shift))
        .route("/api/ops/checkout", post(staff_handler::checkout))
        .route("/api/ops/occupancy", get(staff_handler::live_occupancy))
        .route("/api/ops/trial-pass/checkin", post(staff_handler::trial_pass_checkin))
        .route("/api/ops/members", get(staff_handler::search_members))
        .route("/api/ops/transactions/manual", post(staff_handler::manual_transaction))
        .route("/api/ops/classes", post(staff_handler::create_class))
        .route("/api/ops/classes/{schedule_id}/attendees", get(staff_handler::class_attendees))
        .route("/api/ops/leads", get(staff_handler::list_leads).post(staff_handler::create_lead))
        .route("/api/ops/leads/{id}", patch(staff_handler::update_lead))
        .route("/api/ops/equipment", get(staff_handler::list_equipment))
        .route("/api/ops/equipment/{id}", patch(staff_handler::update_equipment_status))
        .route("/api/ops/equipment/tickets/{ticket_id}", patch(staff_handler::update_equipment_ticket))
        // Trainer
        .route("/api/trainer/availability", put(trainer_handler::update_availability))
        .route("/api/trainer/commissions", get(trainer_handler::list_commissions))
        .route("/api/trainer/classes", get(trainer_handler::list_my_classes))
        .route(
            "/api/trainer/classes/{schedule_id}/attendees/{member_id}",
            patch(trainer_handler::mark_class_attended),
        )
        .route("/api/trainer/pt/bookings", get(trainer_handler::list_pt_bookings))
        .route("/api/trainer/pt/bookings/{id}/complete", patch(trainer_handler::complete_pt_booking))
        .route("/api/trainer/members/{member_id}/metrics", post(trainer_handler::record_member_metrics))
        // Owner
        .route("/api/owner/settings/branding", put(admin_handler::update_branding))
        .route("/api/owner/settings/billing", put(admin_handler::update_billing_settings))
        .route("/api/owner/members/import", post(admin_handler::import_members_csv))
        .route("/api/owner/branches", post(admin_handler::create_branch))
        .route("/api/owner/branches/{id}", put(admin_handler::update_branch))
        .route("/api/owner/staff", post(admin_handler::create_staff))
        .route("/api/owner/staff/{id}/status", patch(admin_handler::update_staff_status))
        .route("/api/owner/plans", post(admin_handler::create_plan))
        .route("/api/owner/plans/{id}", put(admin_handler::update_plan))
        .route("/api/owner/promos", post(admin_handler::create_promo))
        .route("/api/owner/pos/products", post(admin_handler::create_pos_product))
        .route("/api/owner/pt-packages", post(admin_handler::create_pt_package))
        .route("/api/owner/challenges", post(admin_handler::create_challenge))
        .route("/api/owner/equipment", post(admin_handler::create_equipment))
        .route("/api/owner/transactions/{id}/refund", post(admin_handler::refund_transaction))
        .route("/api/owner/reports/revenue", get(admin_handler::revenue_report))
        .route("/api/owner/reports/analytics", get(admin_handler::analytics_report))
        .route("/api/owner/reports/commissions", get(admin_handler::commissions_report))
        .route("/api/owner/reports/export", get(admin_handler::export_revenue_csv))
        .route("/api/owner/audit-logs", get(admin_handler::list_audit_logs))
        // SuperAdmin
        .route(
            "/api/superadmin/tenants",
            get(superadmin_handler::list_tenants).post(superadmin_handler::create_tenant),
        )
        .route("/api/superadmin/tenants/{id}/status", patch(superadmin_handler::update_tenant_status))
        .route(
            "/api/superadmin/saas-plans",
            get(superadmin_handler::list_saas_plans).post(superadmin_handler::create_saas_plan),
        )
        .route("/api/superadmin/saas-plans/{id}", put(superadmin_handler::update_saas_plan))
        .route("/api/superadmin/hero", put(superadmin_handler::update_landing_hero))
        .route("/api/superadmin/cms/{section}", put(superadmin_handler::update_cms_section))
        .route("/api/superadmin/reports/platform", get(superadmin_handler::platform_report))
        .merge(rate_limited_routes)
        .merge(SwaggerUi::new("/swagger-ui").url("/api-docs/openapi.json", ApiDoc::openapi()))
        .layer(TraceLayer::new_for_http())
        .layer(CorsLayer::permissive())
        .with_state(state);

    let addr: SocketAddr = format!("{}:{}", config.server_host, config.server_port).parse()?;
    tracing::info!("Fitnaya backend listening on http://{addr}");

    let listener = tokio::net::TcpListener::bind(addr).await?;
    axum::serve(
        listener,
        app.into_make_service_with_connect_info::<SocketAddr>(),
    )
    .with_graceful_shutdown(shutdown_signal())
    .await?;

    Ok(())
}
