# 02. Role-Based Access Control (RBAC) Matrix

Unified login (`POST /api/auth/login`) differentiates permissions via `UserRole` (`super_admin`, `owner`, `staff`, `trainer`, `member`). Turnstile gate devices authenticate via `X-Gate-Api-Key`.

| Feature / Endpoint | `SuperAdmin` | `Owner` | `Staff` | `Trainer` | `Member` |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Manage Gym Tenants, SaaS Plans & Feature Flags | ✅ | ❌ | ❌ | ❌ | ❌ |
| Dynamic Branding (Logo/Colors), Tax (VAT) & CSV Import | ❌ | ✅ | ❌ | ❌ | ❌ |
| Manage Gym Branches (Multi-Branch) | ❌ | ✅ | ❌ | ❌ | ❌ |
| Manage Staff & Trainer Accounts (Create/Deactivate) | ❌ | ✅ | ❌ | ❌ | ❌ |
| View Revenue, Retention & Trainer Commission Reports | ❌ | ✅ | ❌ | ❌ | ❌ |
| Export Reports (CSV/PDF) & Refund / Void Transactions | ❌ | ✅ | ❌ | ❌ | ❌ |
| View Sensitive Activity Audit Logs | ❌ | ✅ | ❌ | ❌ | ❌ |
| CRUD Membership Plans, Promos & Freeze Fees | ❌ | ✅ | ❌ | ❌ | ❌ |
| CRUD POS Products, PT Packages & Gym Challenges | ❌ | ✅ | ❌ | ❌ | ❌ |
| Manage Class Schedules, Equipment & Lead CRM | ❌ | ✅ | ✅ | ❌ | ❌ |
| Open/Close Cashier Shifts & Cash Reconciliation | ❌ | ✅ | ✅ | ❌ | ❌ |
| Verify Check-in/out, Lockers & Trial Passes (QR/RFID) | ❌ | ✅ | ✅ | ❌ | ❌ |
| Manual Registration & Payments (Cash/EDC/POS) | ❌ | ✅ | ✅ | ❌ | ❌ |
| View All Members & Live Occupancy | ❌ | ✅ | ✅ | ❌ | ❌ |
| Set Trainer Availability & View Personal Commissions | ❌ | ✅ | ❌ | ✅ | ❌ |
| View Teaching Schedule, PT Sessions & Mark Attendance | ❌ | ✅ | ✅ | ✅ | ❌ |
| Record & View Body Metrics / Progress Tracking | ❌ | ✅ | ❌ | ✅ | ✅ |
| Buy Plans/PT Online, Auto-Renew & Prorated Upgrade | ❌ | ❌ | ❌ | ❌ | ✅ |
| Manage Family/Corporate Sub-Members & Paid Freeze | ❌ | ❌ | ❌ | ❌ | ✅ |
| Referrals, Challenges, Loyalty Points & Reviews | ❌ | ❌ | ❌ | ❌ | ✅ |
| View Personal QR, Active Status, Check-ins & PDF Invoice | ❌ | ❌ | ❌ | ❌ | ✅ |
| Book, Cancel, Waitlist Classes & Book PT Sessions | ❌ | ❌ | ❌ | ❌ | ✅ |
| Report Broken Gym Equipment | ✅ | ✅ | ✅ | ✅ | ✅ |
| Manage Profile, Media Upload, Waiver & Soft-Delete | ✅ | ✅ | ✅ | ✅ | ✅ |
| Access Workout Library | ❌ | ✅ | ✅ | ✅ | ✅ |
