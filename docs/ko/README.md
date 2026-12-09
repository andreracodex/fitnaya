🌐 **언어:** [Bahasa Indonesia](../README.md) | [English](../en/README.md) | **한국어**

# Fitnaya — 시스템 문서 (한국어)

**Rust (`Axum` + `SQLx` + `PostgreSQL`)** 백엔드와 **Static SPA (`Vite + React + TypeScript`)** 프론트엔드로 구성된 **멀티테넌트 SaaS & 화이트라벨** 피트니스 관리 플랫폼 모듈형 문서입니다.

---

## 문서 목차

| 파일 | 설명 |
| :--- | :--- |
| [01-architecture.md](./01-architecture.md) | 기술 스택, `backend/` 디렉토리 구조, Docker & 환경 변수. |
| [02-rbac.md](./02-rbac.md) | 5개 역할(`SuperAdmin`, `Owner`, `Staff`, `Trainer`, `Member`) 권한 매트릭스. |
| [03-database-schema.md](../03-database-schema.md) | PostgreSQL `SQLx` 마이그레이션 스키마 (공통 SQL 참조). |
| [04-api-endpoints.md](./04-api-endpoints.md) | 표준 JSON/에러/페이지네이션 규격 및 전체 API 엔드포인트. |
| [05-business-rules.md](./05-business-rules.md) | 원자적 트랜잭션, 웹훅/인증/개인정보 보안, 스케줄러 & 테스트. |
| [06-frontend-architecture.md](./06-frontend-architecture.md) | Static SPA 프론트엔드 구조 & 동적 화이트라벨 테마. |
| [07-saas-whitelabel.md](./07-saas-whitelabel.md) | 멀티테넌트 SaaS, 화이트라벨 브랜딩, 리드 CRM, 세금 & 운영. |
