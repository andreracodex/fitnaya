# 01. Architecture & Directory Structure

Menggunakan **Modular Clean Architecture** untuk memisahkan HTTP layer (`handlers`), logika bisnis (`services`), representasi data (`models`), dan keamanan (`middleware`).

---

## Struktur Direktori `backend/`

```text
backend/
├── Cargo.toml
├── Dockerfile
├── docker-compose.yml          # PostgreSQL 15 + MinIO (S3) + Backend Rust
├── .env.example
├── migrations/
│   └── 0001_initial_schema.sql
├── tests/
│   └── integration_tests.rs    # #[sqlx::test] untuk RBAC, atomik, refund & concurrency
└── src/
    ├── main.rs                 # Router Axum, Swagger UI, (opsional ServeDir SPA), graceful shutdown, seeder, scheduler
    ├── config.rs               # Env vars: DATABASE_URL, JWT_SECRET, S3, WEBHOOK_SECRET, GATE_KEY
    ├── error.rs                # Centralized AppError enum -> JSON Error Response
    ├── response.rs             # ApiResponse<T> & PaginatedResponse<T>
    ├── middleware/
    │   ├── mod.rs
    │   ├── tenant.rs           # TenantContext resolver (Host/Subdomain/Custom Domain + Moka cache)
    │   ├── auth.rs             # JWT Extractor & RoleGuard (SuperAdmin, Owner, Staff, Trainer, Member)
    │   └── rate_limit.rs       # Rate limiter (login, register, OTP trial, forgot-password, QR verify)
    ├── models/                 # DB entities & DTO Request/Response (+ derive utoipa::ToSchema)
    │   ├── mod.rs
    │   ├── branch.rs
    │   ├── user.rs
    │   ├── membership.rs
    │   ├── trial.rs
    │   ├── promo.rs
    │   ├── pos.rs
    │   ├── shift.rs
    │   ├── pt.rs
    │   ├── transaction.rs
    │   ├── checkin.rs
    │   ├── class_schedule.rs
    │   ├── equipment.rs
    │   ├── loyalty.rs
    │   ├── review.rs
    │   ├── metrics.rs
    │   ├── audit.rs
    │   └── workout.rs
    ├── handlers/               # HTTP controllers (tipis, validasi payload -> panggil service)
    │   ├── mod.rs
    │   ├── health_handler.rs   # GET /health (cek DB)
    │   ├── superadmin_handler.rs # Platform: tenants, saas_plans, feature_flags, platform revenue
    │   ├── auth_handler.rs     # Auth, refresh, logout, profile, password reset, consent, soft-delete
    │   ├── upload_handler.rs   # Upload media S3/MinIO
    │   ├── gate_handler.rs     # Self-service turnstile QR & RFID check-in/out
    │   ├── admin_handler.rs    # Owner: branding/tax settings, CSV import, branches, staff, plans, refund, export
    │   ├── staff_handler.rs    # Staff/Owner: check-in/out, shifts, leads CRM, equipment, trial, manual POS
    │   ├── trainer_handler.rs  # Trainer+: availability, classes, PT, commissions, metrics
    │   ├── member_handler.rs   # Member: QR, subscribe, upgrade, freeze, family, loyalty, challenges, reviews
    │   └── webhook_handler.rs  # Midtrans/Xendit callback + HMAC signature verification
    └── services/               # Business logic & SQLx transactions
        ├── mod.rs
        ├── auth_service.rs
        ├── checkin_service.rs
        ├── booking_service.rs
        ├── freeze_service.rs
        ├── promo_service.rs
        ├── loyalty_service.rs
        ├── commission_service.rs
        ├── storage_service.rs
        ├── export_service.rs
        ├── notification_service.rs
        ├── scheduler_service.rs
        └── audit_service.rs
```

---

## Catatan Lingkungan (`.env.example`)

Variabel inti yang harus disiapkan:
* `DATABASE_URL`, `SERVER_HOST`, `SERVER_PORT`
* `JWT_SECRET`, `ACCESS_TOKEN_EXP_MINUTES`, `REFRESH_TOKEN_EXP_DAYS`
* `INITIAL_OWNER_EMAIL`, `INITIAL_OWNER_PASSWORD` (untuk auto-seeder saat startup)
* `SINGLE_TENANT_MODE` (`false` untuk SaaS Multi-Tenant, `true` untuk Dedicated White-Label)
* `PAYMENT_WEBHOOK_SECRET`, `GATE_API_KEY`
* `S3_ENDPOINT`, `S3_BUCKET`, `S3_ACCESS_KEY`, `S3_SECRET_KEY`
