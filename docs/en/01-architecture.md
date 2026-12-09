# 01. Architecture & Directory Structure

Uses **Modular Clean Architecture** separating HTTP controllers (`handlers`), business logic (`services`), data models (`models`), and security (`middleware`).

---

## `backend/` Directory Layout

```text
backend/
├── Cargo.toml
├── Dockerfile
├── docker-compose.yml          # PostgreSQL 15 + MinIO (S3) + Rust Backend
├── .env.example
├── migrations/
│   └── 0001_initial_schema.sql
├── tests/
│   └── integration_tests.rs    # #[sqlx::test] for RBAC, atomic tx, refund & concurrency
└── src/
    ├── main.rs                 # Axum router, Swagger UI, graceful shutdown, seeder, scheduler
    ├── config.rs               # Env vars: DATABASE_URL, JWT_SECRET, S3, WEBHOOK_SECRET, GATE_KEY
    ├── error.rs                # Centralized AppError enum -> standard JSON IntoResponse
    ├── response.rs             # ApiResponse<T> & PaginatedResponse<T>
    ├── middleware/
    │   ├── tenant.rs           # TenantContext resolver (Host/Subdomain/Custom Domain + Moka cache)
    │   ├── auth.rs             # JWT Extractor & RoleGuard (SuperAdmin, Owner, Staff, Trainer, Member)
    │   └── rate_limit.rs       # Rate limiter (login, register, OTP trial, forgot-password, QR verify)
    ├── models/                 # DB entities & DTOs (+ utoipa::ToSchema)
    ├── handlers/               # HTTP route handlers
    └── services/               # Business logic & SQLx transactions
```

---

## Key Environment Variables (`.env.example`)
* `DATABASE_URL`, `SERVER_HOST`, `SERVER_PORT`
* `JWT_SECRET`, `ACCESS_TOKEN_EXP_MINUTES`, `REFRESH_TOKEN_EXP_DAYS`
* `INITIAL_SUPERADMIN_EMAIL`, `INITIAL_SUPERADMIN_PASSWORD`, `INITIAL_OWNER_EMAIL`, `INITIAL_OWNER_PASSWORD`
* `SINGLE_TENANT_MODE` (`false` for Multi-Tenant SaaS, `true` for Dedicated White-Label)
* `PAYMENT_PROVIDER`, `PAYMENT_GATEWAY_SERVER_KEY`, `PAYMENT_WEBHOOK_SECRET`, `GATE_API_KEY`
* `WA_API_URL`, `WA_API_TOKEN`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM`
* `S3_ENDPOINT`, `S3_PUBLIC_URL`, `S3_BUCKET`, `S3_ACCESS_KEY`, `S3_SECRET_KEY`
