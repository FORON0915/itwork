# 잇워크 (ItWork)

예식장·기업행사·파티 등 **행사장**과 축가·연주·사회·DJ·음향 **프리랜서**를 연결하는 외주 매칭 플랫폼입니다.

- 배포 주소: https://itwork-seven.vercel.app
- 팀 노션: (링크 기입)
- 기간: 2026.12.28 ~ 2027.01.28

## 핵심 흐름

프로젝트 등록 → 프리랜서 지원 → 수락/거절 → 계약 → 테스트 결제 → 진행 → 완료 → 상호 평가

## 기술 스택

Next.js 16 (App Router) · TypeScript · Tailwind CSS · Supabase (Auth, Postgres, RLS) · 토스페이먼츠 테스트 결제 · Vercel

## 로컬에서 실행하기

Node.js 22 버전을 사용합니다.

```bash
git clone https://github.com/FORON0915/itwork.git
cd itwork
npm install
cp .env.example .env.local   # 값은 팀장에게 받아서 채우기
npm run dev                  # http://localhost:3000
```

## 팀과 담당 영역

| 담당 | 역할 | 화면 (`src/app`) | 로직 (`src/features`) | 테이블 |
|---|---|---|---|---|
| A 팀장 | PM, 공통, 배포 | `layout.tsx`, `page.tsx` | `src/lib`, `src/components` | - |
| B 회원 | 회원, 프로필 | `(auth)`, `profile`, `freelancers` | `auth` | profiles, freelancer_profiles, portfolios |
| C 프로젝트 | 프로젝트 | `projects`, `projects/new`, `projects/[id]`, `projects/[id]/edit` | `projects` | projects |
| D 지원·계약 | 지원, 계약 | `projects/[id]/apply`, `projects/[id]/applications`, `applications`, `contracts` | `applications` | applications, contracts |
| E 결제·평가 | 결제, 알림, 평가 | `contracts/[id]/pay`, `contracts/[id]/review`, `payments`, `notifications` | `payments`, `notifications`, `reviews` | payments, notifications, reviews |

## 폴더 구조

```
src/
  app/            화면(주소). 데이터를 불러와 보여주는 역할만
  features/       기능별 코드. actions.ts(쓰기), queries.ts(읽기), components/
  components/     두 기능 이상이 함께 쓰는 UI
  lib/
    constants.ts  상태·카테고리의 한글 이름
    supabase/     client(브라우저), server(서버), admin(결제 승인 전용)
  types/          DB 타입
  proxy.ts        로그인 세션 갱신
supabase/migrations/   DB 변경 기록
docs/             ERD, 서버 인터페이스 명세, 세팅 체크리스트
```

## 협업 규칙

### 브랜치

- `main`: 항상 배포 가능한 상태. 직접 push 금지, PR로만 반영
- 작업 브랜치: `feat/기능`, `fix/버그`, `docs/문서`, `chore/설정` (예: `feat/project-list`)
- 브랜치는 1~2일 안에 합칠 수 있는 크기로 만들고, 작업 시작 전에 최신 `main`을 받습니다

### 커밋

`feat: 프로젝트 목록 필터 추가`처럼 `종류: 내용` 형식으로 씁니다. 종류는 브랜치와 같습니다.

### PR

1. 템플릿을 채워 PR을 엽니다. 다 못 끝냈으면 Draft로 엽니다
2. CI(lint, build) 통과와 팀원 1명 이상의 승인이 필요합니다
3. 리뷰는 24시간 안에 남깁니다
4. **Squash and merge**로 합치고 브랜치를 삭제합니다. `main`에 합쳐지면 자동으로 배포됩니다
5. 남의 담당 폴더나 `src/lib`, `src/components`를 고칠 때는 담당자를 리뷰어로 지정합니다

### DB 변경

1. 이미 적용한 마이그레이션 파일은 수정하지 않고 새 파일을 추가합니다
2. 대시보드에서 테이블을 직접 고치지 않습니다
3. 새 테이블에는 RLS와 `grant`를, 새 함수에는 `revoke execute ... from public, anon, authenticated` 후 필요한 `grant`를 함께 씁니다
4. PR 승인 후 팀장이 Supabase에 적용하고 팀에 알립니다

### 보안

- `.env.local`은 커밋하지 않습니다. 새 환경 변수는 이름만 `.env.example`에 추가합니다
- 키를 실수로 올렸다면 커밋을 지우는 것으로 끝내지 말고 **즉시 팀장에게 알려 키를 재발급**합니다
- 결제는 `test_`로 시작하는 키만 사용합니다

## 문서

- [ERD와 권한](docs/ERD.md)
- [서버 인터페이스 명세](docs/API.md)
- [초기 세팅 체크리스트](docs/SETUP.md)
