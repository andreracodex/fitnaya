# 01. 아키텍처 및 디렉토리 구조

HTTP 컨트롤러(`handlers`), 비즈니스 로직(`services`), 데이터 모델(`models`), 보안(`middleware`)을 분리한 **모듈형 클린 아키텍처**를 사용합니다.

---

## `backend/` 디렉토리 구조

```text
backend/
├── Cargo.toml
├── Dockerfile
├── docker-compose.yml          # PostgreSQL 15 + MinIO (S3) + Rust 백엔드
├── .env.example
├── migrations/
│   └── 0001_initial_schema.sql
├── tests/
│   └── integration_tests.rs    # RBAC, 원자적 트랜잭션, 환불 & 동시성 테스트
└── src/
    ├── main.rs                 # Axum 라우터, Swagger UI, 우아한 종료, 시더, 스케줄러
    ├── config.rs               # 환경 변수 로드
    ├── error.rs                # 중앙 집중식 AppError -> JSON 에러 응답
    ├── response.rs             # ApiResponse<T> & PaginatedResponse<T>
    ├── middleware/
    │   ├── tenant.rs           # TenantContext 리졸버 (Host/서브도메인 + Moka 캐시)
    │   ├── auth.rs             # JWT 추출기 & RoleGuard (SuperAdmin, Owner, Staff, Trainer, Member)
    │   └── rate_limit.rs       # 요청 속도 제한 (로그인, 회원가입, OTP, QR 검증)
    ├── models/                 # DB 엔티티 & DTO (+ utoipa::ToSchema)
    ├── handlers/               # HTTP 라우트 핸들러
    └── services/               # 비즈니스 로직 & SQLx 트랜잭션
```

---

## 주요 환경 변수 (`.env.example`)
* `DATABASE_URL`, `SERVER_HOST`, `SERVER_PORT`
* `JWT_SECRET`, `ACCESS_TOKEN_EXP_MINUTES`, `REFRESH_TOKEN_EXP_DAYS`
* `INITIAL_SUPERADMIN_EMAIL`, `INITIAL_SUPERADMIN_PASSWORD`, `INITIAL_OWNER_EMAIL`, `INITIAL_OWNER_PASSWORD`
* `SINGLE_TENANT_MODE` (`false`: 멀티테넌트 SaaS, `true`: 단독 화이트라벨)
* `PAYMENT_PROVIDER`, `PAYMENT_GATEWAY_SERVER_KEY`, `PAYMENT_WEBHOOK_SECRET`, `GATE_API_KEY`
* `WA_API_URL`, `WA_API_TOKEN`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM`
* `S3_ENDPOINT`, `S3_PUBLIC_URL`, `S3_BUCKET`, `S3_ACCESS_KEY`, `S3_SECRET_KEY`
