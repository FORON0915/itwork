# ERD와 권한 (v0.1 초안)

실제 정의는 `supabase/migrations/20261229000000_init.sql`입니다. 문서와 다르면 SQL이 기준입니다.

```mermaid
erDiagram
  AUTH_USERS ||--o| profiles : "가입 후 생성"
  profiles ||--o| freelancer_profiles : "프리랜서만"
  freelancer_profiles ||--o{ portfolios : ""
  profiles ||--o{ projects : "의뢰인이 등록"
  projects ||--o{ applications : ""
  freelancer_profiles ||--o{ applications : "지원"
  applications ||--o| contracts : "수락 시 생성"
  projects ||--o{ contracts : "유효 계약 1개"
  contracts ||--o{ payments : "성공 1건"
  contracts ||--o{ reviews : "최대 2건"
  profiles ||--o{ notifications : ""

  profiles {
    uuid id PK
    user_role role "client, freelancer"
    text display_name "활동명 또는 업체명"
    text avatar_url
  }
  freelancer_profiles {
    uuid profile_id PK, FK
    category_array categories "분야, 복수"
    text_array regions "활동 지역, 복수"
    int desired_pay "희망 페이"
    text bio
  }
  portfolios {
    uuid id PK
    uuid freelancer_id FK
    portfolio_type type "youtube, soundcloud, instagram, etc"
    text title
    text url
    int sort_order
  }
  projects {
    uuid id PK
    uuid client_id FK
    text title
    category category "vocal, band, mc, dj, sound"
    timestamptz event_start_at
    timestamptz event_end_at
    text region_sido
    text region_sigungu
    text venue_name
    int budget "원"
    text description
    project_status status "open, closed, cancelled"
  }
  applications {
    uuid id PK
    uuid project_id FK
    uuid freelancer_id FK
    text message
    int proposed_pay "계약 금액이 됨"
    application_status status "pending, accepted, rejected, withdrawn"
  }
  contracts {
    uuid id PK
    uuid project_id FK
    uuid application_id FK
    uuid client_id FK
    uuid freelancer_id FK
    int amount "수락 시점 금액 고정"
    contract_status status
  }
  payments {
    uuid id PK
    uuid contract_id FK
    text order_id UK
    text payment_key UK
    int amount
    payment_status status "ready, done, failed"
    timestamptz approved_at
  }
  notifications {
    uuid id PK
    uuid user_id FK
    notification_type type
    text message
    text link
    timestamptz read_at
  }
  reviews {
    uuid id PK
    uuid contract_id FK
    uuid reviewer_id FK
    uuid reviewee_id FK
    int rating "1~5"
    text comment
  }
```

## 상태 전환

| 단계 | 일어나는 일 | 프로젝트 | 지원서 | 계약 |
|---|---|---|---|---|
| 지원 | 프리랜서가 지원 | open | pending | - |
| 계약 | 의뢰인이 수락, 나머지 자동 거절 | closed | accepted / rejected | pending_payment |
| 진행 | 테스트 결제 승인 | closed | accepted | in_progress |
| 완료 | 의뢰인이 완료 처리, 양쪽 평가 가능 | closed | accepted | completed |
| 결제 전 취소 | 양쪽 중 한 명이 취소, 다시 모집 | open | withdrawn | cancelled |

## 권한 방향

| 테이블 | 조회 | 쓰기 |
|---|---|---|
| profiles | 전체 | 본인. 역할은 가입 후 변경 불가 |
| freelancer_profiles, portfolios | 전체 | 프리랜서 본인 |
| projects | 전체 | 의뢰인 본인, 모집중일 때만 |
| applications | 지원자, 해당 의뢰인 | 지원자 본인. 수락·거절은 함수로만 |
| contracts, payments | 계약 당사자 | 직접 쓰기 불가, 함수로만 |
| notifications | 본인 | 읽음 표시만 |
| reviews | 전체 | 완료된 계약의 당사자, 1인 1회 |

`profiles`는 누구나 볼 수 있습니다. 전화번호와 이메일 같은 개인정보 컬럼을 추가하지 마세요.

## 팀에서 확정할 것

1. **프로젝트 하나에 한 명만 뽑습니다.** 축가와 사회가 모두 필요하면 프로젝트를 두 개 등록합니다.
2. **계약 금액은 지원자의 제안 금액입니다.** 지원 후에는 금액을 바꿀 수 없습니다.
3. **한 계정은 역할 하나만 가집니다.** 의뢰인과 프리랜서를 겸하려면 계정이 두 개 필요합니다.
4. **결제 후 취소·환불은 없습니다.**
5. **계약 후 연락 수단이 아직 없습니다.** 필요하면 계약 당사자만 볼 수 있는 별도 테이블로 추가합니다.
