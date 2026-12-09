🌐 **언어:** [Bahasa Indonesia](./README.md) | [English](./README.en.md) | **한국어**

# Fitnaya — SaaS & 화이트라벨 피트니스(Gym) 관리 시스템

**Rust (`Axum` + `SQLx` + `PostgreSQL`)** 백엔드와 서버 리소스를 최소화한 **Static SPA (`Vite` + `React` + `TypeScript` + `Tailwind CSS`)** 프론트엔드로 구축된 **멀티테넌트 SaaS 및 화이트라벨** 피트니스 관리 플랫폼입니다.

---

## 주요 기능

* **멀티테넌트 & 화이트라벨:** 하나의 코드베이스로 서브도메인/커스텀 도메인 기반 여러 피트니스 센터 운영 또는 단독 구축(`SINGLE_TENANT_MODE=true`) 지원, 동적 브랜딩(로고, 테마 색상, 세금) 제공.
* **5단계 RBAC 권한 제어:** `SuperAdmin`, `Owner`, `Staff`, `Trainer`, `Member` 통합 로그인(`JWT` + 리프레시 토큰 로테이션).
* **센터 운영 & POS:** QR 및 RFID 체크인(데스크 및 자동 게이트), 실시간 이용 인원(Live Occupancy), 라커 관리, 캐셔 시프트 정산, 리테일 POS, 기구 유지보수 티켓, 리드 CRM.
* **멤버십 & 클래스:** 지점별/전지점/패밀리/기업 멤버십, 일할 계산 업그레이드(Prorate), 유료 멤버십 일시정지(Freeze) 및 자동 복구, 동시성 안전 클래스 예약(`SELECT ... FOR UPDATE`)과 자동 대기열(Waitlist) 승격, PT 세션 및 커미션, 로열티 포인트, 인바디/체성분 기록.
* **프로덕션 연동:** Midtrans Snap / Xendit 결제 및 HMAC-SHA512 웹훅 검증, WhatsApp 및 SMTP 이메일 알림, S3/MinIO 미디어 업로드, CSV/PDF 인보이스 내보내기, 개인정보 비식별화(Soft-Delete).

---

## 빠른 실행 (Windows & Linux)

### 1. 데이터베이스 및 스토리지 실행 (Docker)
```bash
cd backend
cp .env.example .env
docker compose up -d postgres minio
```

### 2. 백엔드 & 프론트엔드 동시 실행
프로젝트 루트 폴더에서 실행:
```bash
npm run dev
```
데모 데이터와 함께 실행하려면(`--seed-demo`):
```bash
npm run dev:demo
```

* **프론트엔드:** `http://localhost:5173`
* **백엔드 API:** `http://localhost:8080`
* **Swagger UI (OpenAPI):** `http://localhost:8080/swagger-ui`
* **헬스 체크:** `http://localhost:8080/health`

---

## 문서 목차

* [docs/ko/README.md](./docs/ko/README.md) — 문서 인덱스 (한국어)
* [docs/01-architecture.md](./docs/01-architecture.md) — 백엔드 아키텍처 및 디렉토리 구조
* [docs/02-rbac.md](./docs/02-rbac.md) — 5개 역할 권한 매트릭스
* [docs/03-database-schema.md](./docs/03-database-schema.md) — PostgreSQL (`SQLx`) 스키마
* [docs/04-api-endpoints.md](./docs/04-api-endpoints.md) — JSON 응답 규격 및 API 엔드포인트
* [docs/05-business-rules.md](./docs/05-business-rules.md) — 원자적 트랜잭션, 보안 및 테스트
* [docs/06-frontend-architecture.md](./docs/06-frontend-architecture.md) — Static SPA 프론트엔드 구조
* [docs/07-saas-whitelabel.md](./docs/07-saas-whitelabel.md) — 멀티테넌트 SaaS & 화이트라벨 설계
