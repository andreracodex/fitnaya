# 07. SaaS Multi-Tenant & White-Label Architecture

**Single Codebase, Two Deployment Modes:**
* **SaaS Mode (`SINGLE_TENANT_MODE=false`):** Subdomain routing (`gym.fitnaya.id`) or custom domain white-label (`app.gym.com`) resolved by `TenantContext` middleware with `Moka` in-memory cache.
* **Dedicated Mode (`SINGLE_TENANT_MODE=true`):** Deployed on a client's own VPS with a single active tenant.
* **Commercial Features:** `Lead CRM`, automatic VAT (`tax_percent`), bulk CSV member import, `--seed-demo` seeder, and automated S3/MinIO database backups (`scripts/backup_db.sh`).
