🌐 **README:** [Bahasa Indonesia](../README.md) | [English](../README.en.md) | [한국어](../README.ko.md)
📖 **Docs Language:** **Bahasa Indonesia** | [English](./en/README.md) | [한국어](./ko/README.md)

# Fitnaya — SaaS & White-Label Gym Management System (Docs)

Dokumentasi modular untuk membangun platform manajemen gym **SaaS Multi-Tenant + White-Label** dengan **Rust (`Axum` + `SQLx` + `PostgreSQL`)** dan **Static SPA (`Vite + React + TypeScript`)**. Setiap bagian dipisah per file agar mudah dibaca manusia dan hemat token saat dibaca AI Coding Agent.

---

## Indeks Dokumentasi

| File | Isi & Kapan Dibaca |
| :--- | :--- |
| [01-architecture.md](./01-architecture.md) | Tech stack, struktur direktori `backend/`, Docker, & konvensi modul. |
| [02-rbac.md](./02-rbac.md) | Matriks hak akses 4 role (`Owner`, `Staff`, `Trainer`, `Member`). |
| [03-database-schema.md](./03-database-schema.md) | SQL lengkap `migrations/0001_initial_schema.sql` (13 enum, 19 tabel, 16 index). |
| [04-api-endpoints.md](./04-api-endpoints.md) | Standar kontrak JSON/Error/Pagination & daftar seluruh API endpoint. |
| [05-business-rules.md](./05-business-rules.md) | Aturan transaksi atomik, keamanan webhook/auth/UU PDP, scheduler & testing. |
| [06-frontend-architecture.md](./06-frontend-architecture.md) | Arsitektur Frontend Static SPA + Dynamic White-Label Theme. |
| [07-saas-whitelabel.md](./07-saas-whitelabel.md) | Arsitektur SaaS Multi-Tenant, White-Label, SuperAdmin, CRM, PPN & Ops Produksi. |

---

## Tech Stack Ringkas

* **Runtime & Web:** `Axum` v0.7+ (`Tokio`), `tower_governor` (rate limit), `moka` (tenant cache), `utoipa` (OpenAPI/Swagger UI).
* **Database:** `PostgreSQL` v15+ dengan `SQLx` (compile-time checked + migrations).
* **Auth & Security:** `jsonwebtoken` (Access + Refresh Token), `argon2`, `hmac` + `sha2` (webhook/gate).
* **Storage & Export:** `aws-sdk-s3` / `rust-s3` (S3/MinIO), `csv` & `printpdf` (export & invoice PDF).
* **Observability:** `tracing` & `tracing-subscriber`.
* **Infra:** `Dockerfile` & `docker-compose.yml` (PostgreSQL + MinIO + Backend).

---

## Panduan Eksekusi Bertahap untuk AI

Berikan instruksi bertahap agar hemat konteks dan mudah diverifikasi:

1. **Tahap 1 — Fondasi & Database:**
   > Baca `docs/01-architecture.md` dan `docs/03-database-schema.md`. Buat `Cargo.toml`, `Dockerfile`, `docker-compose.yml`, `.env.example`, dan `migrations/0001_initial_schema.sql`.
2. **Tahap 2 — Core & Auth:**
   > Baca `docs/02-rbac.md` dan `docs/05-business-rules.md` (bagian Auth & Security). Implementasikan `config.rs`, `error.rs`, `response.rs`, `middleware/auth.rs`, `middleware/rate_limit.rs`, serta `auth_handler.rs` & `health_handler.rs`.
3. **Tahap 3 — Domain & Endpoints:**
   > Baca `docs/04-api-endpoints.md` dan `docs/05-business-rules.md`. Implementasikan `models/`, `services/`, dan `handlers/` secara bertahap per modul (`member`, `staff`, `trainer`, `admin`, `gate`, `upload`, `webhook`).
4. **Tahap 4 — Scheduler & Testing:**
   > Implementasikan `scheduler_service.rs`, `tests/integration_tests.rs`, pastikan kompilasi bebas warning, dan lengkapi `README.md` cara menjalankan server.
