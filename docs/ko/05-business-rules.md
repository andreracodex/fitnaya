# 05. 비즈니스 규칙, 보안 및 테스트

1. **테넌트 격리 & 원자적 트랜잭션 (`sqlx::Transaction`):**
   * 모든 비즈니스 쿼리는 `TenantContext`의 `tenant_id`로 격리되며, 유료 기능은 `saas_plans.feature_flags`를 확인합니다.
   * 결제 성공(`webhook` / 현장 `ops`) 시 `tax_idr` 계산, `transactions` `'paid'` 처리, `promos.used_count` 증가, `cashier_shifts` 갱신 및 각 유형(`subscription`, `plan_upgrade`, `freeze_fee`, `pt_package`, `pos_retail`)을 단일 트랜잭션으로 처리합니다.
   * 환불(`POST /api/owner/transactions/:id/refund`)은 재고/잔액을 원자적으로 복구하고 `audit_logs`에 기록합니다.
   * 클래스 예약은 `SELECT ... FOR UPDATE`를 사용하며, 취소(시작 2시간 전까지) 시 최상위 대기열 회원을 자동 승격합니다.
2. **일시정지(Freeze), 패밀리/기업 & 자동 갱신:**
   * `'active'` 멤버십만 일시정지할 수 있으며, `'frozen'` 상태에서는 체크인 및 예약이 차단됩니다.
   * 백그라운드 스케줄러가 만료된 일시정지를 자동 복구하고 만료된 멤버십 상태를 갱신합니다.
3. **보안, 웹훅 & 개인정보 보호:**
   * 웹훅은 HMAC-SHA512 서명과 `idempotency_key`를 검증합니다.
   * 로그인, 회원가입, 체험권 OTP, 비밀번호 재설정, QR 검증에 요청 속도 제한(Rate Limiting)을 적용합니다.
   * `DELETE /api/auth/account`는 재무 이력을 유지한 채 개인정보를 비식별화(Soft-Delete)합니다.
4. **자동화 테스트:**
   * 단위 테스트(`cargo test`)로 HMAC 검증 및 일할 계산 로직을 검증합니다.
   * 통합 테스트(`cargo test -- --ignored`, `DATABASE_URL` 필요)로 실제 PostgreSQL 트랜잭션을 검증합니다.
