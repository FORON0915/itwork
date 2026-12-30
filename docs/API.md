# 서버 인터페이스 명세 (v0.1)

단순 조회·등록·수정은 `src/lib/supabase/server.ts`로 테이블에 접근하고 RLS가 권한을 검사합니다.
상태나 금액이 바뀌는 일은 아래 DB 함수를 `supabase.rpc()`로 호출합니다.

## DB 함수

| 함수 | 담당 | 호출 권한 | 입력 | 결과 | 오류 |
|---|---|---|---|---|---|
| `accept_application` | D 지원·계약 | 해당 의뢰인 | `p_application_id` | 계약 id | `NOT_FOUND_OR_FORBIDDEN`, `PROJECT_NOT_OPEN`, `APPLICATION_NOT_PENDING` |
| `reject_application` | D 지원·계약 | 해당 의뢰인 | `p_application_id` | - | `NOT_FOUND_OR_FORBIDDEN` |
| `complete_contract` | D 지원·계약 | 의뢰인 | `p_contract_id` | - | `CONTRACT_NOT_IN_PROGRESS` |
| `cancel_contract` | D 지원·계약 | 계약 당사자 | `p_contract_id` | - | `CONTRACT_NOT_CANCELLABLE` |
| `prepare_payment` | E 결제·평가 | 의뢰인 | `p_contract_id` | `order_id`, `amount` (배열 1건) | `CONTRACT_NOT_PAYABLE` |
| `confirm_payment` | E 결제·평가 | 서버(admin)만 | `p_order_id`, `p_payment_key`, `p_amount`, `p_method` | 계약 id | `ORDER_NOT_FOUND`, `AMOUNT_MISMATCH`, `PAYMENT_NOT_READY` |

지원, 수락, 거절, 결제, 완료, 취소, 평가 알림은 DB가 자동으로 만듭니다. 화면에서 따로 넣지 않습니다.

## 결제 순서

1. 의뢰인이 결제하기를 누르면 서버가 `prepare_payment`로 주문번호와 금액을 받습니다
2. 그 값으로 토스 테스트 결제창을 엽니다
3. 토스가 `/payments/success?paymentKey&orderId&amount`로 돌려보냅니다
4. 서버가 `payments`에서 `orderId`를 조회해 상태가 `ready`이고 금액이 주소의 `amount`와 같은지 확인합니다. **다르면 승인하지 않습니다**
5. 서버가 토스 승인 API(`POST https://api.tosspayments.com/v1/payments/confirm`)를 호출합니다. 3번 이후 10분 안에 해야 합니다
6. 성공하면 `confirm_payment`를 호출합니다. 실패하면 토스 결제 취소 API로 되돌립니다

## 화면별 서버 함수

담당자가 만들면서 채웁니다.

| 이름 | 파일 | 담당 | 입력 | 결과 | 설명 |
|---|---|---|---|---|---|
| `getProjects` | `src/features/projects/queries.ts` | C 프로젝트 | 필터 (`category`, `sido`, `from`, `to`, `status`, `minBudget`), 페이지 번호 | `projects`, `total` | 행사일 빠른순, 12개씩. 기본은 모집중이고 행사 전인 것만 |
| `getProject` | `src/features/projects/queries.ts` | C 프로젝트 | 프로젝트 id | 프로젝트와 올린 사람 이름, 없으면 `null` | 상세·수정 화면 |
| `countApplications` | `src/features/projects/queries.ts` | C 프로젝트 | 프로젝트 id | 지원서 수 | 올린 본인만 셀 수 있음 |
| `getViewer` | `src/lib/auth.ts` | 공용 | - | `id`와 `role`, 로그인 전이면 `null` | 지금 보는 사람 |
| `saveProject` | `src/features/projects/actions.ts` | C 프로젝트 | 프로젝트 id(등록이면 `null`), 폼 값 | 성공하면 상세로 이동, 실패하면 오류 문구 | 등록과 수정 |
| `cancelProject` | `src/features/projects/actions.ts` | C 프로젝트 | 프로젝트 id | 성공하면 상세로 이동, 실패하면 오류 문구 | 지원서가 있을 때 모집 취소 |
| `login` | `src/features/auth/actions.ts` | B 회원 | 이메일, 비밀번호, 돌아갈 주소 | 성공하면 보던 화면이나 목록으로, 역할이 없으면 `/onboarding`으로 이동. 실패하면 오류 문구 | 이메일 로그인 |
| `signup` | `src/features/auth/actions.ts` | B 회원 | 이메일, 비밀번호, 비밀번호 확인 | 성공하면 `/onboarding`으로 이동, 이메일 인증이 켜져 있으면 안내 문구 | 회원가입 |
| `logout` | `src/features/auth/actions.ts` | B 회원 | - | 첫 화면으로 이동 | 로그아웃 |
| `saveOnboarding` | `src/features/auth/actions.ts` | B 회원 | 역할, 활동 이름, (프리랜서만) 분야·지역·희망 금액·소개 | 성공하면 목록으로 이동, 실패하면 오류 문구 | 역할은 저장 후 변경 불가 |
