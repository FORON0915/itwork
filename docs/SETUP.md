# 초기 세팅 체크리스트 (팀장용)

위에서부터 순서대로 진행합니다.

## 1. GitHub

- [x] 레포 만들기 (Private로 시작)
- [x] 스타터 파일을 `main`에 push
- [x] Public으로 전환
- [x] 팀원 4명을 Collaborator로 초대
- [ ] Settings > Rules에서 `main` 보호: PR 필수, 승인 1명, CI의 `check` 통과 필수
- [ ] Settings > General에서 Squash merging만 허용, 머지 후 브랜치 자동 삭제

Public을 권하는 이유: Vercel 무료(Hobby) 요금제는 비공개 레포의 협업 배포를 지원하지 않습니다. 비공개로 해야 하면 Vercel Pro가 필요합니다.

## 2. Supabase

- [x] 새 프로젝트 만들기 (리전: Seoul)
- [x] SQL Editor에 `supabase/migrations/20261229000000_init.sql` 전체를 붙여넣고 **한 번만** 실행
- [x] Table Editor에 테이블 9개가 보이고 모두 RLS가 켜져 있는지 확인
- [ ] Project Settings > API Keys에서 Publishable key와 Secret key 확인
- [ ] Authentication > URL Configuration에 `http://localhost:3000/**` 추가 (배포 후 배포 주소도 추가)

실행 전에 `docs/ERD.md`의 "팀에서 확정할 것"을 먼저 합의하면 다시 고칠 일이 줄어듭니다.

## 3. 토스페이먼츠

- [ ] 개발자센터 회원가입 후 테스트 클라이언트 키와 시크릿 키 확인 (둘 다 `test_`로 시작, 같은 세트)

## 4. 로컬 실행

- [ ] `npm install`
- [ ] `cp .env.example .env.local` 후 값 채우기
- [ ] `npm run dev`로 첫 화면 확인

## 5. Vercel

Vercel의 GitHub 연결은 사용하지 않습니다. `main`에 합쳐지면 `.github/workflows/deploy.yml`이 배포합니다.

- [ ] Vercel(`itwork-team2`)에서 토큰을 만들어 GitHub 레포의 Actions 시크릿 `VERCEL_TOKEN`으로 등록
- [ ] Actions > "Vercel 배포" > Run workflow (첫 실행 때 `itwork` 프로젝트가 만들어짐)
- [ ] Vercel 프로젝트의 Environment Variables에 `.env.example` 항목 등록 (`NEXT_PUBLIC_SITE_URL`은 배포 주소) 후 다시 실행
- [ ] 배포 주소를 Supabase URL Configuration과 README에 추가

## 6. 팀 공유

- [ ] 키는 공개 채널에 올리지 말고 팀원에게 개별 전달. `SUPABASE_SECRET_KEY`와 `TOSS_SECRET_KEY`는 결제 담당자에게만
- [ ] DB 타입 생성 후 커밋: `npx supabase login` 다음 `npx supabase gen types typescript --project-id <프로젝트 ID> > src/types/database.ts`
- [ ] 팀원 전원이 로컬 실행에 성공했는지 데일리 스크럼에서 확인
