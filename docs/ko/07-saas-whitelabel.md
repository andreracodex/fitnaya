# 07. SaaS 멀티테넌트 & 화이트라벨 아키텍처

**하나의 코드베이스로 두 가지 배포 모드 지원:**
* **SaaS 모드 (`SINGLE_TENANT_MODE=false`):** 서브도메인(`gym.fitnaya.id`) 또는 커스텀 도메인 화이트라벨(`app.gym.com`)을 `TenantContext` 미들웨어와 `Moka` 인메모리 캐시로 자동 라우팅합니다.
* **단독 구축 모드 (`SINGLE_TENANT_MODE=true`):** 고객사 자체 VPS에 단일 테넌트로 배포합니다.
* **상용화 기능:** `Lead CRM`, 자동 부가세(`tax_percent`) 계산, CSV 회원 일괄 등록, `--seed-demo` 데모 시더, S3/MinIO 자동 DB 백업(`scripts/backup_db.sh`).
