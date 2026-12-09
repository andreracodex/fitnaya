use std::env;

/// Application configuration loaded from environment variables.
#[derive(Clone, Debug)]
pub struct Config {
    pub server_host: String,
    pub server_port: u16,
    pub database_url: String,
    pub single_tenant_mode: bool,
    pub default_tenant_slug: String,
    pub jwt_secret: String,
    pub access_token_exp_minutes: i64,
    pub refresh_token_exp_days: i64,
    pub initial_superadmin_email: String,
    pub initial_superadmin_password: String,
    pub initial_owner_email: String,
    pub initial_owner_password: String,
    pub payment_provider: String,
    pub payment_gateway_server_key: String,
    pub payment_is_production: bool,
    pub payment_webhook_secret: String,
    pub gate_api_key: String,
    pub wa_api_url: String,
    pub wa_api_token: String,
    pub smtp_host: String,
    pub smtp_port: u16,
    pub smtp_user: String,
    pub smtp_password: String,
    pub smtp_from: String,
    pub app_public_url: String,
    pub s3_endpoint: String,
    pub s3_public_url: String,
    pub s3_bucket: String,
    pub s3_access_key: String,
    pub s3_secret_key: String,
    pub s3_region: String,
}

impl Config {
    /// Load configuration from environment variables.
    pub fn from_env() -> Result<Self, String> {
        Ok(Self {
            server_host: env::var("SERVER_HOST").unwrap_or_else(|_| "0.0.0.0".to_string()),
            server_port: env::var("SERVER_PORT")
                .unwrap_or_else(|_| "8080".to_string())
                .parse()
                .map_err(|_| "SERVER_PORT must be a valid u16".to_string())?,
            database_url: env::var("DATABASE_URL")
                .map_err(|_| "DATABASE_URL is required".to_string())?,
            single_tenant_mode: env::var("SINGLE_TENANT_MODE")
                .unwrap_or_else(|_| "false".to_string())
                .parse()
                .unwrap_or(false),
            default_tenant_slug: env::var("DEFAULT_TENANT_SLUG")
                .unwrap_or_else(|_| "fitnaya-demo".to_string()),
            jwt_secret: env::var("JWT_SECRET")
                .map_err(|_| "JWT_SECRET is required".to_string())?,
            access_token_exp_minutes: env::var("ACCESS_TOKEN_EXP_MINUTES")
                .unwrap_or_else(|_| "15".to_string())
                .parse()
                .unwrap_or(15),
            refresh_token_exp_days: env::var("REFRESH_TOKEN_EXP_DAYS")
                .unwrap_or_else(|_| "30".to_string())
                .parse()
                .unwrap_or(30),
            initial_superadmin_email: env::var("INITIAL_SUPERADMIN_EMAIL")
                .unwrap_or_else(|_| "superadmin@fitnaya.id".to_string()),
            initial_superadmin_password: env::var("INITIAL_SUPERADMIN_PASSWORD")
                .unwrap_or_else(|_| "SuperAdminChangeMe123!".to_string()),
            initial_owner_email: env::var("INITIAL_OWNER_EMAIL")
                .unwrap_or_else(|_| "owner@fitnaya.id".to_string()),
            initial_owner_password: env::var("INITIAL_OWNER_PASSWORD")
                .unwrap_or_else(|_| "OwnerChangeMe123!".to_string()),
            payment_provider: env::var("PAYMENT_PROVIDER")
                .unwrap_or_else(|_| "midtrans".to_string())
                .to_lowercase(),
            payment_gateway_server_key: env::var("PAYMENT_GATEWAY_SERVER_KEY")
                .unwrap_or_default(),
            payment_is_production: env::var("PAYMENT_IS_PRODUCTION")
                .unwrap_or_else(|_| "false".to_string())
                .parse()
                .unwrap_or(false),
            payment_webhook_secret: env::var("PAYMENT_WEBHOOK_SECRET")
                .unwrap_or_else(|_| "dev-webhook-secret".to_string()),
            gate_api_key: env::var("GATE_API_KEY")
                .unwrap_or_else(|_| "dev-gate-api-key".to_string()),
            wa_api_url: env::var("WA_API_URL").unwrap_or_default(),
            wa_api_token: env::var("WA_API_TOKEN").unwrap_or_default(),
            smtp_host: env::var("SMTP_HOST").unwrap_or_default(),
            smtp_port: env::var("SMTP_PORT")
                .unwrap_or_else(|_| "587".to_string())
                .parse()
                .unwrap_or(587),
            smtp_user: env::var("SMTP_USER").unwrap_or_default(),
            smtp_password: env::var("SMTP_PASSWORD").unwrap_or_default(),
            smtp_from: env::var("SMTP_FROM")
                .unwrap_or_else(|_| "noreply@fitnaya.id".to_string()),
            app_public_url: env::var("APP_PUBLIC_URL")
                .unwrap_or_else(|_| "http://localhost:5173".to_string()),
            s3_endpoint: env::var("S3_ENDPOINT")
                .unwrap_or_else(|_| "http://localhost:9000".to_string()),
            s3_public_url: env::var("S3_PUBLIC_URL")
                .unwrap_or_else(|_| "http://localhost:9000".to_string()),
            s3_bucket: env::var("S3_BUCKET")
                .unwrap_or_else(|_| "fitnaya-media".to_string()),
            s3_access_key: env::var("S3_ACCESS_KEY")
                .unwrap_or_else(|_| "minioadmin".to_string()),
            s3_secret_key: env::var("S3_SECRET_KEY")
                .unwrap_or_else(|_| "minioadmin".to_string()),
            s3_region: env::var("S3_REGION")
                .unwrap_or_else(|_| "ap-southeast-1".to_string()),
        })
    }
}
