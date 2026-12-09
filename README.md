🌐 **Bahasa:** **Bahasa Indonesia** | [English](./README.en.md) | [한국어](./README.ko.md)

# Fitnaya — SaaS & White-Label Gym Management System

Platform manajemen gym modern berbasis **SaaS Multi-Tenant & White-Label** dengan backend **Rust (`Axum` + `SQLx` + `PostgreSQL`)** dan frontend **Static SPA (`Vite` + `React` + `TypeScript` + `Tailwind CSS`)** yang hemat resource server.

---

## Fitur Utama

* **Multi-Tenant & White-Label:** 1 codebase untuk banyak gym (subdomain / custom domain) atau mode dedicated (`SINGLE_TENANT_MODE=true`), lengkap dengan *dynamic branding* (logo, warna tema, PPN).
* **5 Role RBAC:** `SuperAdmin`, `Owner`, `Staff`, `Trainer`, dan `Member` dalam satu pintu login (`JWT` + *Refresh Token Rotation*).
* **Operasional Gym & Kasir:** Check-in QR & RFID (*Turnstile Gate* / resepsionis), *live occupancy*, manajemen loker, shift kasir, POS retail, inventaris alat, dan *Lead CRM*.
* **Membership & Kelas:** Paket single/all-branch/Family/Corporate, *upgrade prorate*, *freeze* berbayar dengan *auto-resume*, booking kelas (`SELECT ... FOR UPDATE`), *auto-waitlist*, sesi Personal Trainer, *loyalty points*, dan *body metrics*.
* **Integrasi Produksi:** Payment Gateway (Midtrans Snap / Xendit Invoice + verifikasi HMAC-SHA512), notifikasi WhatsApp & Email SMTP, upload media S3/MinIO, export CSV & invoice PDF, serta kepatuhan UU PDP (*soft-delete* & anonimisasi).

---

## Menjalankan Proyek (Windows & Linux)

### 1. Jalankan Database & Storage (Opsional via Docker)
```bash
cd backend
cp .env.example .env
docker compose up -d postgres minio
```

### 2. Jalankan Backend & Frontend Sekaligus
Dari folder root:
```bash
npm run dev
```
Atau jalankan sekaligus mengisi data demo (`--seed-demo`):
```bash
npm run dev:demo
```

* **Frontend:** `http://localhost:5173`
* **Backend API:** `http://localhost:8080`
* **Swagger UI (OpenAPI):** `http://localhost:8080/swagger-ui`
* **Health Check:** `http://localhost:8080/health`

---

## Indeks Dokumentasi

* [docs/README.md](./docs/README.md) — Indeks & panduan eksekusi AI
* [docs/01-architecture.md](./docs/01-architecture.md) — Arsitektur & struktur direktori `backend/`
* [docs/02-rbac.md](./docs/02-rbac.md) — Matriks hak akses 5 role
* [docs/03-database-schema.md](./docs/03-database-schema.md) — Skema PostgreSQL (`SQLx`)
* [docs/04-api-endpoints.md](./docs/04-api-endpoints.md) — Kontrak JSON & daftar endpoint API
* [docs/05-business-rules.md](./docs/05-business-rules.md) — Aturan transaksi atomik, keamanan & testing
* [docs/06-frontend-architecture.md](./docs/06-frontend-architecture.md) — Arsitektur Frontend Static SPA
* [docs/07-saas-whitelabel.md](./docs/07-saas-whitelabel.md) — Arsitektur SaaS Multi-Tenant & White-Label
