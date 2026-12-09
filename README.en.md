🌐 **Language:** [Bahasa Indonesia](./README.md) | **English** | [한국어](./README.ko.md)

# Fitnaya — SaaS & White-Label Gym Management System

A modern **Multi-Tenant SaaS & White-Label** gym management platform powered by a **Rust (`Axum` + `SQLx` + `PostgreSQL`)** backend and a resource-efficient **Static SPA (`Vite` + `React` + `TypeScript` + `Tailwind CSS`)** frontend.

---

## Key Features

* **Multi-Tenant & White-Label:** Single codebase serving multiple gyms via subdomains or custom domains, plus dedicated deployment (`SINGLE_TENANT_MODE=true`) with dynamic branding (logo, theme colors, VAT/tax).
* **5-Role RBAC:** `SuperAdmin`, `Owner`, `Staff`, `Trainer`, and `Member` under a unified login (`JWT` + Refresh Token Rotation).
* **Gym Floor & POS Operations:** QR & RFID check-in (reception & automated turnstile gates), live occupancy tracking, locker management, cashier shift reconciliation, retail POS, equipment maintenance tickets, and Lead CRM.
* **Memberships & Classes:** Single/all-branch/Family/Corporate plans, prorated upgrades, paid membership freeze with auto-resume, concurrency-safe class booking (`SELECT ... FOR UPDATE`) with auto-waitlist promotion, Personal Trainer sessions, loyalty points, and body metrics.
* **Production Integrations:** Midtrans Snap & Xendit Invoice checkout with HMAC-SHA512 webhook verification, WhatsApp & SMTP email notifications, S3/MinIO media uploads, CSV & PDF invoice export, and soft-delete personal data anonymization.

---

## Quick Start (Windows & Linux)

### 1. Start Database & Object Storage (Docker)
```bash
cd backend
cp .env.example .env
docker compose up -d postgres minio
```

### 2. Run Backend & Frontend Together
From the repository root:
```bash
npm run dev
```
Or start with sample demo data (`--seed-demo`):
```bash
npm run dev:demo
```

* **Frontend:** `http://localhost:5173`
* **Backend API:** `http://localhost:8080`
* **Swagger UI (OpenAPI):** `http://localhost:8080/swagger-ui`
* **Health Check:** `http://localhost:8080/health`

---

## Documentation Index

* [docs/README.md](./docs/README.md) — Documentation index & staged AI guide
* [docs/01-architecture.md](./docs/01-architecture.md) — Backend architecture & directory layout
* [docs/02-rbac.md](./docs/02-rbac.md) — 5-role access control matrix
* [docs/03-database-schema.md](./docs/03-database-schema.md) — PostgreSQL (`SQLx`) schema
* [docs/04-api-endpoints.md](./docs/04-api-endpoints.md) — JSON response contract & API endpoints
* [docs/05-business-rules.md](./docs/05-business-rules.md) — Atomic transactions, security & testing
* [docs/06-frontend-architecture.md](./docs/06-frontend-architecture.md) — Static SPA frontend architecture
* [docs/07-saas-whitelabel.md](./docs/07-saas-whitelabel.md) — Multi-tenant SaaS & white-label design
