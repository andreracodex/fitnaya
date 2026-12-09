🌐 **Language:** [Bahasa Indonesia](../README.md) | **English** | [한국어](../ko/README.md)

# Fitnaya — System Documentation (English)

Modular documentation for the **Multi-Tenant SaaS & White-Label** gym management platform built with **Rust (`Axum` + `SQLx` + `PostgreSQL`)** and **Static SPA (`Vite + React + TypeScript`)**.

---

## Documentation Index

| File | Description |
| :--- | :--- |
| [01-architecture.md](./01-architecture.md) | Tech stack, `backend/` directory layout, Docker, & env vars. |
| [02-rbac.md](./02-rbac.md) | 5-role RBAC matrix (`SuperAdmin`, `Owner`, `Staff`, `Trainer`, `Member`). |
| [03-database-schema.md](../03-database-schema.md) | Full PostgreSQL `SQLx` migration schema (shared SQL reference). |
| [04-api-endpoints.md](./04-api-endpoints.md) | Standard JSON/Error/Pagination contract & all API endpoints. |
| [05-business-rules.md](./05-business-rules.md) | Atomic transactions, webhook/auth/PDP security, scheduler & testing. |
| [06-frontend-architecture.md](./06-frontend-architecture.md) | Static SPA frontend architecture & dynamic white-label theme. |
| [07-saas-whitelabel.md](./07-saas-whitelabel.md) | Multi-tenant SaaS, white-label branding, Lead CRM, tax & production ops. |
