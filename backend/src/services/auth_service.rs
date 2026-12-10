use argon2::{
    password_hash::{rand_core::OsRng, PasswordHash, PasswordHasher, PasswordVerifier, SaltString},
    Argon2,
};
use chrono::{Duration, Utc};
use jsonwebtoken::{encode, EncodingKey, Header};
use rand::Rng;
use reqwest::Client;
use serde_json::json;
use sha2::{Digest, Sha256};
use sqlx::PgPool;
use uuid::Uuid;

use crate::{
    config::Config,
    error::AppError,
    middleware::auth::Claims,
    models::user::{
        AuthResponse, ChangePasswordRequest, ConsentRequest, ForgotPasswordRequest, LoginRequest,
        RegisterRequest, ResetPasswordRequest, UpdateProfileRequest, UserProfile, UserRole,
        UserRow,
    },
    services::notification_service,
};

pub fn hash_password(password: &str) -> Result<String, AppError> {
    let salt = SaltString::generate(&mut OsRng);
    Argon2::default()
        .hash_password(password.as_bytes(), &salt)
        .map(|h| h.to_string())
        .map_err(|e| AppError::Internal(format!("Password hashing failed: {e}")))
}

pub fn verify_password(password: &str, hash: &str) -> Result<bool, AppError> {
    let parsed = PasswordHash::new(hash)
        .map_err(|e| AppError::Internal(format!("Invalid stored password hash: {e}")))?;
    Ok(Argon2::default()
        .verify_password(password.as_bytes(), &parsed)
        .is_ok())
}

/// Hash opaque tokens (refresh / password reset) with SHA-256 before storing in DB.
pub fn hash_token(raw: &str) -> String {
    let mut hasher = Sha256::new();
    hasher.update(raw.as_bytes());
    hex::encode(hasher.finalize())
}

fn generate_opaque_token() -> String {
    format!("{}{}", Uuid::new_v4().simple(), Uuid::new_v4().simple())
}

fn generate_referral_code() -> String {
    const CHARSET: &[u8] = b"ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let mut rng = rand::thread_rng();
    (0..8)
        .map(|_| CHARSET[rng.gen_range(0..CHARSET.len())] as char)
        .collect()
}

fn generate_access_token(
    user_id: Uuid,
    tenant_id: Option<Uuid>,
    role: UserRole,
    config: &Config,
) -> Result<(String, i64), AppError> {
    let now = Utc::now();
    let exp = now + Duration::minutes(config.access_token_exp_minutes);
    let claims = Claims {
        sub: user_id,
        tenant_id,
        role,
        iat: now.timestamp() as usize,
        exp: exp.timestamp() as usize,
    };

    let token = encode(
        &Header::default(),
        &claims,
        &EncodingKey::from_secret(config.jwt_secret.as_bytes()),
    )
    .map_err(|e| AppError::Internal(format!("JWT encode failed: {e}")))?;

    Ok((token, config.access_token_exp_minutes * 60))
}

async fn issue_token_pair(
    db: &PgPool,
    user: UserRow,
    config: &Config,
) -> Result<AuthResponse, AppError> {
    let (access_token, expires_in_seconds) =
        generate_access_token(user.id, user.tenant_id, user.role, config)?;
    let raw_refresh = generate_opaque_token();
    let refresh_hash = hash_token(&raw_refresh);
    let refresh_exp = Utc::now() + Duration::days(config.refresh_token_exp_days);

    sqlx::query("INSERT INTO refresh_tokens (user_id, token_hash, expires_at) VALUES ($1, $2, $3)")
        .bind(user.id)
        .bind(&refresh_hash)
        .bind(refresh_exp)
        .execute(db)
        .await?;

    Ok(AuthResponse {
        access_token,
        refresh_token: raw_refresh,
        expires_in_seconds,
        user: user.into(),
    })
}

pub async fn register(
    db: &PgPool,
    config: &Config,
    tenant_id: Uuid,
    ip_address: Option<String>,
    req: RegisterRequest,
) -> Result<AuthResponse, AppError> {
    if !req.accept_terms || !req.accept_waiver {
        return Err(AppError::BadRequest(
            "Terms of Service and Liability Waiver must be accepted".to_string(),
        ));
    }

    let password_hash = hash_password(&req.password)?;
    let mut tx = db.begin().await?;

    let referred_by: Option<Uuid> = if let Some(code) = req.referral_code.as_deref() {
        sqlx::query_scalar(
            "SELECT id FROM users WHERE tenant_id = $1 AND referral_code = $2 AND deleted_at IS NULL",
        )
        .bind(tenant_id)
        .bind(code.trim().to_uppercase())
        .fetch_optional(&mut *tx)
        .await?
    } else {
        None
    };

    let own_referral = generate_referral_code();
    let user: UserRow = sqlx::query_as(
        r#"
        INSERT INTO users (tenant_id, full_name, email, phone, password_hash, role, referral_code, referred_by_user_id)
        VALUES ($1, $2, $3, $4, $5, 'member', $6, $7)
        RETURNING id, tenant_id, full_name, email, phone, avatar_url, password_hash, role,
                  referral_code, is_active, deleted_at, created_at
        "#,
    )
    .bind(tenant_id)
    .bind(req.full_name.trim())
    .bind(req.email.trim().to_lowercase())
    .bind(req.phone.trim())
    .bind(&password_hash)
    .bind(&own_referral)
    .bind(referred_by)
    .fetch_one(&mut *tx)
    .await?;

    sqlx::query(
        "INSERT INTO loyalty_wallets (user_id, tenant_id, points_balance) VALUES ($1, $2, 0)",
    )
    .bind(user.id)
    .bind(tenant_id)
    .execute(&mut *tx)
    .await?;

    let doc_ver = req.document_version.unwrap_or_else(|| "v1.0".to_string());
    for doc_type in ["terms_of_service", "liability_waiver"] {
        sqlx::query(
            r#"
            INSERT INTO user_consents (tenant_id, user_id, document_type, document_version, ip_address)
            VALUES ($1, $2, $3, $4, $5)
            "#,
        )
        .bind(tenant_id)
        .bind(user.id)
        .bind(doc_type)
        .bind(&doc_ver)
        .bind(ip_address.as_deref())
        .execute(&mut *tx)
        .await?;
    }

    tx.commit().await?;
    issue_token_pair(db, user, config).await
}

pub async fn login(
    db: &PgPool,
    config: &Config,
    tenant_id: Uuid,
    req: LoginRequest,
) -> Result<AuthResponse, AppError> {
    let email = req.email.trim().to_lowercase();

    // SuperAdmin has tenant_id IS NULL; tenant users match tenant_id.
    let user: Option<UserRow> = sqlx::query_as(
        r#"
        SELECT id, tenant_id, full_name, email, phone, avatar_url, password_hash, role,
               referral_code, is_active, deleted_at, created_at
        FROM users
        WHERE email = $1 AND deleted_at IS NULL
          AND (tenant_id = $2 OR (tenant_id IS NULL AND role = 'super_admin'))
        LIMIT 1
        "#,
    )
    .bind(&email)
    .bind(tenant_id)
    .fetch_optional(db)
    .await?;

    let user =
        user.ok_or_else(|| AppError::Unauthorized("Invalid email or password".to_string()))?;

    if !user.is_active {
        return Err(AppError::Forbidden("Account is deactivated".to_string()));
    }

    if !verify_password(&req.password, &user.password_hash)? {
        return Err(AppError::Unauthorized(
            "Invalid email or password".to_string(),
        ));
    }

    issue_token_pair(db, user, config).await
}

pub async fn refresh_token(
    db: &PgPool,
    config: &Config,
    raw_token: &str,
) -> Result<AuthResponse, AppError> {
    let token_hash = hash_token(raw_token);
    let mut tx = db.begin().await?;

    let user_id: Option<Uuid> = sqlx::query_scalar(
        r#"
        UPDATE refresh_tokens
        SET revoked_at = NOW()
        WHERE token_hash = $1 AND revoked_at IS NULL AND expires_at > NOW()
        RETURNING user_id
        "#,
    )
    .bind(&token_hash)
    .fetch_optional(&mut *tx)
    .await?;

    let user_id = user_id
        .ok_or_else(|| AppError::Unauthorized("Invalid or expired refresh token".to_string()))?;

    let user: UserRow = sqlx::query_as(
        r#"
        SELECT id, tenant_id, full_name, email, phone, avatar_url, password_hash, role,
               referral_code, is_active, deleted_at, created_at
        FROM users
        WHERE id = $1 AND deleted_at IS NULL AND is_active = TRUE
        "#,
    )
    .bind(user_id)
    .fetch_optional(&mut *tx)
    .await?
    .ok_or_else(|| AppError::Unauthorized("User account unavailable".to_string()))?;

    tx.commit().await?;
    issue_token_pair(db, user, config).await
}

pub async fn logout(db: &PgPool, raw_token: &str) -> Result<(), AppError> {
    let token_hash = hash_token(raw_token);
    sqlx::query("UPDATE refresh_tokens SET revoked_at = NOW() WHERE token_hash = $1")
        .bind(&token_hash)
        .execute(db)
        .await?;
    Ok(())
}

pub async fn get_profile(db: &PgPool, user_id: Uuid) -> Result<UserProfile, AppError> {
    let user: UserRow = sqlx::query_as(
        r#"
        SELECT id, tenant_id, full_name, email, phone, avatar_url, password_hash, role,
               referral_code, is_active, deleted_at, created_at
        FROM users
        WHERE id = $1 AND deleted_at IS NULL
        "#,
    )
    .bind(user_id)
    .fetch_optional(db)
    .await?
    .ok_or_else(|| AppError::NotFound("User not found".to_string()))?;

    Ok(user.into())
}

pub async fn update_profile(
    db: &PgPool,
    user_id: Uuid,
    req: UpdateProfileRequest,
) -> Result<UserProfile, AppError> {
    let user: UserRow = sqlx::query_as(
        r#"
        UPDATE users
        SET full_name = COALESCE($2, full_name),
            phone = COALESCE($3, phone),
            avatar_url = COALESCE($4, avatar_url),
            updated_at = NOW()
        WHERE id = $1 AND deleted_at IS NULL
        RETURNING id, tenant_id, full_name, email, phone, avatar_url, password_hash, role,
                  referral_code, is_active, deleted_at, created_at
        "#,
    )
    .bind(user_id)
    .bind(req.full_name.map(|s| s.trim().to_string()))
    .bind(req.phone.map(|s| s.trim().to_string()))
    .bind(req.avatar_url)
    .fetch_optional(db)
    .await?
    .ok_or_else(|| AppError::NotFound("User not found".to_string()))?;

    Ok(user.into())
}

pub async fn change_password(
    db: &PgPool,
    user_id: Uuid,
    req: ChangePasswordRequest,
) -> Result<(), AppError> {
    let current_hash: Option<String> =
        sqlx::query_scalar("SELECT password_hash FROM users WHERE id = $1 AND deleted_at IS NULL")
            .bind(user_id)
            .fetch_optional(db)
            .await?;

    let current_hash =
        current_hash.ok_or_else(|| AppError::NotFound("User not found".to_string()))?;

    if !verify_password(&req.current_password, &current_hash)? {
        return Err(AppError::BadRequest(
            "Current password is incorrect".to_string(),
        ));
    }

    let new_hash = hash_password(&req.new_password)?;
    sqlx::query("UPDATE users SET password_hash = $2, updated_at = NOW() WHERE id = $1")
        .bind(user_id)
        .bind(&new_hash)
        .execute(db)
        .await?;

    Ok(())
}

pub async fn forgot_password(
    db: &PgPool,
    http: &Client,
    config: &Config,
    tenant_id: Uuid,
    req: ForgotPasswordRequest,
) -> Result<(), AppError> {
    let email = req.email.trim().to_lowercase();
    let user: Option<(Uuid, String)> = sqlx::query_as(
        "SELECT id, phone FROM users WHERE email = $1 AND tenant_id = $2 AND deleted_at IS NULL",
    )
    .bind(&email)
    .bind(tenant_id)
    .fetch_optional(db)
    .await?;

    if let Some((uid, phone)) = user {
        let raw_token = generate_opaque_token();
        let token_hash = hash_token(&raw_token);
        let exp = Utc::now() + Duration::minutes(30);

        sqlx::query(
            "INSERT INTO password_reset_tokens (user_id, token_hash, expires_at) VALUES ($1, $2, $3)",
        )
        .bind(uid)
        .bind(&token_hash)
        .bind(exp)
        .execute(db)
        .await?;

        let reset_url = format!("{}/reset-password?token={raw_token}", config.app_public_url);
        let msg = format!(
            "Gunakan tautan berikut untuk mereset password Anda (berlaku 30 menit): {reset_url}"
        );

        notification_service::send_notification(
            db,
            http,
            config,
            tenant_id,
            uid,
            "email",
            "password_reset",
            &email,
            "Reset Password Akun Fitnaya",
            &msg,
        )
        .await;

        if !config.wa_api_url.trim().is_empty() {
            notification_service::send_notification(
                db,
                http,
                config,
                tenant_id,
                uid,
                "whatsapp",
                "password_reset",
                &phone,
                "Reset Password",
                &msg,
            )
            .await;
        }
    }

    Ok(())
}

pub async fn reset_password(db: &PgPool, req: ResetPasswordRequest) -> Result<(), AppError> {
    let token_hash = hash_token(&req.token);
    let mut tx = db.begin().await?;

    let user_id: Option<Uuid> = sqlx::query_scalar(
        r#"
        UPDATE password_reset_tokens
        SET used_at = NOW()
        WHERE token_hash = $1 AND used_at IS NULL AND expires_at > NOW()
        RETURNING user_id
        "#,
    )
    .bind(&token_hash)
    .fetch_optional(&mut *tx)
    .await?;

    let user_id = user_id
        .ok_or_else(|| AppError::BadRequest("Invalid or expired reset token".to_string()))?;

    let new_hash = hash_password(&req.new_password)?;
    sqlx::query("UPDATE users SET password_hash = $2, updated_at = NOW() WHERE id = $1")
        .bind(user_id)
        .bind(&new_hash)
        .execute(&mut *tx)
        .await?;

    sqlx::query("UPDATE refresh_tokens SET revoked_at = NOW() WHERE user_id = $1")
        .bind(user_id)
        .execute(&mut *tx)
        .await?;

    tx.commit().await?;
    Ok(())
}

pub async fn record_consent(
    db: &PgPool,
    tenant_id: Uuid,
    user_id: Uuid,
    ip_address: Option<String>,
    req: ConsentRequest,
) -> Result<(), AppError> {
    sqlx::query(
        r#"
        INSERT INTO user_consents (tenant_id, user_id, document_type, document_version, ip_address)
        VALUES ($1, $2, $3, $4, $5)
        "#,
    )
    .bind(tenant_id)
    .bind(user_id)
    .bind(req.document_type.trim())
    .bind(req.document_version.trim())
    .bind(ip_address.as_deref())
    .execute(db)
    .await?;

    Ok(())
}

/// Soft-delete and anonymize personal data (UU PDP compliance) while preserving financial records.
pub async fn soft_delete_account(db: &PgPool, user_id: Uuid) -> Result<(), AppError> {
    let mut tx = db.begin().await?;
    let anon_email = format!("deleted_{}@anonymized.local", user_id.simple());
    let anon_phone = format!("del_{}", &user_id.simple().to_string()[..12]);

    sqlx::query(
        r#"
        UPDATE users
        SET full_name = 'Deleted User',
            email = $2,
            phone = $3,
            avatar_url = NULL,
            rfid_uid = NULL,
            is_active = FALSE,
            deleted_at = NOW(),
            updated_at = NOW()
        WHERE id = $1 AND deleted_at IS NULL
        "#,
    )
    .bind(user_id)
    .bind(&anon_email)
    .bind(&anon_phone)
    .execute(&mut *tx)
    .await?;

    sqlx::query("UPDATE refresh_tokens SET revoked_at = NOW() WHERE user_id = $1")
        .bind(user_id)
        .execute(&mut *tx)
        .await?;

    tx.commit().await?;
    Ok(())
}

/// Startup auto-seeder: creates default SaaS plan, default tenant, main branch, SuperAdmin, and Owner.
pub async fn seed_defaults(db: &PgPool, config: &Config) -> anyhow::Result<()> {
    let mut tx = db.begin().await?;

    // 1. Ensure default SaaS Plan ("Pro")
    let plan_id: Uuid =
        match sqlx::query_scalar::<_, Uuid>("SELECT id FROM saas_plans WHERE name = 'Pro' LIMIT 1")
            .fetch_optional(&mut *tx)
            .await?
        {
            Some(id) => id,
            None => {
                sqlx::query_scalar(
                    r#"
                INSERT INTO saas_plans (name, price_idr, max_branches, feature_flags)
                VALUES ('Pro', 999000, 10, $1)
                RETURNING id
                "#,
                )
                .bind(json!({
                    "multi_branch": true,
                    "pt_module": true,
                    "turnstile_gate": true,
                    "custom_domain": true,
                    "csv_import": true
                }))
                .fetch_one(&mut *tx)
                .await?
            }
        };

    // 2. Ensure default Tenant
    let tenant_id: Uuid = match sqlx::query_scalar::<_, Uuid>(
        "SELECT id FROM tenants WHERE slug = $1 LIMIT 1",
    )
    .bind(&config.default_tenant_slug)
    .fetch_optional(&mut *tx)
    .await?
    {
        Some(id) => {
            sqlx::query(
                "UPDATE tenants SET primary_color = '#bffe00', secondary_color = '#191a24' WHERE id = $1 AND UPPER(primary_color) = '#2563EB'",
            )
            .bind(id)
            .execute(&mut *tx)
            .await?;
            id
        }
        None => {
            sqlx::query_scalar(
                r#"
                INSERT INTO tenants (saas_plan_id, slug, gym_name, primary_color, secondary_color, status)
                VALUES ($1, $2, 'Fitnaya', '#bffe00', '#191a24', 'active')
                RETURNING id
                "#,
            )
            .bind(plan_id)
            .bind(&config.default_tenant_slug)
            .fetch_one(&mut *tx)
            .await?
        }
    };

    // 3. Ensure default Branch
    let branch_exists: bool =
        sqlx::query_scalar("SELECT EXISTS(SELECT 1 FROM branches WHERE tenant_id = $1)")
            .bind(tenant_id)
            .fetch_one(&mut *tx)
            .await?;

    if !branch_exists {
        sqlx::query(
            "INSERT INTO branches (tenant_id, name, address) VALUES ($1, 'Main Branch', 'Jakarta')",
        )
        .bind(tenant_id)
        .execute(&mut *tx)
        .await?;
    }

    // 4. Ensure SuperAdmin
    let superadmin_exists: bool =
        sqlx::query_scalar("SELECT EXISTS(SELECT 1 FROM users WHERE role = 'super_admin')")
            .fetch_one(&mut *tx)
            .await?;

    if !superadmin_exists {
        let hash = hash_password(&config.initial_superadmin_password)
            .map_err(|e| anyhow::anyhow!(e.to_string()))?;
        sqlx::query(
            r#"
            INSERT INTO users (tenant_id, full_name, email, phone, password_hash, role)
            VALUES (NULL, 'Platform SuperAdmin', $1, '080000000000', $2, 'super_admin')
            "#,
        )
        .bind(config.initial_superadmin_email.to_lowercase())
        .bind(&hash)
        .execute(&mut *tx)
        .await?;
        tracing::info!("Default SuperAdmin seeded");
    }

    // 5. Ensure default Tenant Owner
    let owner_exists: bool = sqlx::query_scalar(
        "SELECT EXISTS(SELECT 1 FROM users WHERE tenant_id = $1 AND role = 'owner')",
    )
    .bind(tenant_id)
    .fetch_one(&mut *tx)
    .await?;

    if !owner_exists {
        let hash = hash_password(&config.initial_owner_password)
            .map_err(|e| anyhow::anyhow!(e.to_string()))?;
        sqlx::query(
            r#"
            INSERT INTO users (tenant_id, full_name, email, phone, password_hash, role)
            VALUES ($1, 'Gym Owner', $2, '081111111111', $3, 'owner')
            "#,
        )
        .bind(tenant_id)
        .bind(config.initial_owner_email.to_lowercase())
        .bind(&hash)
        .execute(&mut *tx)
        .await?;
        tracing::info!(
            "Default Owner seeded for tenant '{}'",
            config.default_tenant_slug
        );
    }

    tx.commit().await?;
    Ok(())
}

/// Optional demo data seeder triggered via `--seed-demo` CLI flag.
pub async fn seed_demo(db: &PgPool, config: &Config) -> anyhow::Result<()> {
    let tenant_id: Uuid = sqlx::query_scalar("SELECT id FROM tenants WHERE slug = $1 LIMIT 1")
        .bind(&config.default_tenant_slug)
        .fetch_one(db)
        .await?;

    let plan_exists: bool =
        sqlx::query_scalar("SELECT EXISTS(SELECT 1 FROM membership_plans WHERE tenant_id = $1)")
            .bind(tenant_id)
            .fetch_one(db)
            .await?;

    if !plan_exists {
        sqlx::query(
            r#"
            INSERT INTO membership_plans (tenant_id, name, description, duration_days, price_idr, max_members, freeze_fee_idr, max_freeze_days)
            VALUES
                ($1, 'Bulanan Reguler', 'Akses gym penuh 30 hari', 30, 350000, 1, 50000, 14),
                ($1, 'Tahunan VIP', 'Akses all-branch 365 hari', 365, 3500000, 1, 50000, 60),
                ($1, 'Couple Fit', 'Paket berdua 30 hari', 30, 600000, 2, 75000, 14)
            "#,
        )
        .bind(tenant_id)
        .execute(db)
        .await?;

        sqlx::query(
            r#"
            INSERT INTO workout_guides (tenant_id, title, muscle_group, instructions)
            VALUES
                (NULL, 'Barbell Bench Press', 'Chest', '3 sets x 8-12 reps, kontrol turun ke dada'),
                (NULL, 'Lat Pulldown', 'Back', '3 sets x 10-12 reps, tarik ke dada atas')
            "#,
        )
        .execute(db)
        .await?;

        tracing::info!(
            "Demo data seeded for tenant '{}'",
            config.default_tenant_slug
        );
    }

    Ok(())
}
