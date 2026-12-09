🌐 **Root README:** [Bahasa Indonesia](../README.md) | [English](../README.en.md) | [한국어](../README.ko.md)

# Fitnaya Backend (Rust / Axum / SQLx)

Backend SaaS Multi-Tenant & White-Label untuk Sistem Manajemen Gym.

## 1. Persiapan Cepat (Docker)

```bash
cp .env.example .env
docker compose up -d postgres minio
```

## 2. Menjalankan Server Lokal

```bash
# Jalankan server (otomatis menjalankan migrasi SQLx & seed default owner/superadmin)
cargo run

# Atau jalankan sekaligus seed data demo (paket & workout guides)
cargo run -- --seed-demo
```

Setelah server berjalan:
- **Health Check:** `http://localhost:8080/health`
- **Swagger UI (OpenAPI):** `http://localhost:8080/swagger-ui`
- **Tenant Config:** `http://localhost:8080/api/public/tenant-config`

## 3. Pengujian (Testing)

```bash
# Unit tests (tanpa database)
cargo test

# Integration tests (membutuhkan PostgreSQL aktif di DATABASE_URL)
cargo test -- --ignored
```

## 4. Backup Database

```bash
chmod +x scripts/backup_db.sh
./scripts/backup_db.sh
```
