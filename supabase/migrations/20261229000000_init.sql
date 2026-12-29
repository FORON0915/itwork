-- 행사장 ↔ 음악·진행 프리랜서 매칭 : 공통 스키마 v0.1
-- 원칙 1) 모든 테이블 RLS ON
-- 원칙 2) 돈·상태가 바뀌는 일은 테이블 직접 수정 금지, 아래 함수(RPC)로만
-- 원칙 3) 이미 적용한 마이그레이션은 고치지 않고 새 파일을 추가

-- ───────────── ENUM ─────────────
create type public.user_role as enum ('client', 'freelancer');
create type public.category as enum ('vocal', 'band', 'mc', 'dj', 'sound');
create type public.project_status as enum ('open', 'closed', 'cancelled');
create type public.application_status as enum ('pending', 'accepted', 'rejected', 'withdrawn');
create type public.contract_status as enum ('pending_payment', 'in_progress', 'completed', 'cancelled');
create type public.payment_status as enum ('ready', 'done', 'failed');
create type public.portfolio_type as enum ('youtube', 'soundcloud', 'instagram', 'etc');
create type public.notification_type as enum
  ('application_received', 'application_accepted', 'application_rejected',
   'payment_done', 'contract_completed', 'contract_cancelled', 'review_received');

-- ───────────── B. 회원·프로필 ─────────────
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role public.user_role not null,
  display_name text not null check (char_length(display_name) between 1 and 30),
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.freelancer_profiles (
  profile_id uuid primary key references public.profiles (id) on delete cascade,
  categories public.category[] not null check (cardinality(categories) > 0),
  regions text[] not null default '{}',
  desired_pay integer check (desired_pay > 0),
  bio text check (char_length(bio) <= 2000),
  updated_at timestamptz not null default now()
);

create table public.portfolios (
  id uuid primary key default gen_random_uuid(),
  freelancer_id uuid not null references public.freelancer_profiles (profile_id) on delete cascade,
  type public.portfolio_type not null,
  title text not null check (char_length(title) between 1 and 100),
  url text not null check (url ~ '^https://'),
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- ───────────── C. 프로젝트 ─────────────
create table public.projects (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null default auth.uid() references public.profiles (id),
  title text not null check (char_length(title) between 1 and 100),
  category public.category not null,
  event_start_at timestamptz not null,
  event_end_at timestamptz not null,
  region_sido text not null,
  region_sigungu text not null,
  venue_name text,
  budget integer not null check (budget > 0),
  description text not null check (char_length(description) between 1 and 5000),
  status public.project_status not null default 'open',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (event_end_at > event_start_at)
);

-- ───────────── D. 지원·계약 ─────────────
create table public.applications (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id),
  freelancer_id uuid not null default auth.uid() references public.freelancer_profiles (profile_id),
  message text not null check (char_length(message) between 1 and 2000),
  proposed_pay integer not null check (proposed_pay > 0),
  status public.application_status not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (project_id, freelancer_id)
);

create table public.contracts (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id),
  application_id uuid not null unique references public.applications (id),
  client_id uuid not null references public.profiles (id),
  freelancer_id uuid not null references public.profiles (id),
  amount integer not null check (amount > 0),
  status public.contract_status not null default 'pending_payment',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
-- 한 프로젝트에 살아있는 계약은 1개뿐
create unique index contracts_one_active on public.contracts (project_id) where status <> 'cancelled';

-- ───────────── E. 결제·알림·리뷰 ─────────────
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  contract_id uuid not null references public.contracts (id),
  order_id text not null unique,
  payment_key text unique,
  amount integer not null check (amount > 0),
  method text,
  status public.payment_status not null default 'ready',
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
-- 한 계약에 성공한 결제는 1건뿐 (중복 결제 방지)
create unique index payments_one_done on public.payments (contract_id) where status = 'done';

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  type public.notification_type not null,
  message text not null,
  link text not null,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  contract_id uuid not null references public.contracts (id),
  reviewer_id uuid not null default auth.uid() references public.profiles (id),
  reviewee_id uuid not null references public.profiles (id),
  rating smallint not null check (rating between 1 and 5),
  comment text check (char_length(comment) <= 1000),
  created_at timestamptz not null default now(),
  unique (contract_id, reviewer_id),
  check (reviewer_id <> reviewee_id)
);

create index on public.portfolios (freelancer_id);
create index on public.projects (status, category, event_start_at);
create index on public.projects (region_sido, region_sigungu);
create index on public.projects (client_id);
create index on public.applications (freelancer_id);
create index on public.contracts (client_id);
create index on public.contracts (freelancer_id);
create index on public.payments (contract_id);
create index on public.notifications (user_id, created_at desc);
create index on public.reviews (reviewee_id);

-- 평균 별점 (리뷰 테이블의 RLS를 그대로 따름)
create view public.profile_ratings with (security_invoker = true) as
  select reviewee_id as profile_id, round(avg(rating), 1) as avg_rating, count(*) as review_count
  from public.reviews group by reviewee_id;

-- ───────────── updated_at 자동 갱신 ─────────────
create function public.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end $$;

create trigger t_updated before update on public.profiles for each row execute function public.set_updated_at();
create trigger t_updated before update on public.freelancer_profiles for each row execute function public.set_updated_at();
create trigger t_updated before update on public.projects for each row execute function public.set_updated_at();
create trigger t_updated before update on public.applications for each row execute function public.set_updated_at();
create trigger t_updated before update on public.contracts for each row execute function public.set_updated_at();
create trigger t_updated before update on public.payments for each row execute function public.set_updated_at();

-- ───────────── 권한: 전부 회수 후 필요한 것만 ─────────────
revoke all on all tables in schema public from anon, authenticated;
grant all on all tables in schema public to service_role;

-- 비로그인도 볼 수 있는 공개 정보
grant select on public.profiles, public.freelancer_profiles, public.portfolios,
  public.projects, public.reviews, public.profile_ratings to anon, authenticated;
-- 로그인 + RLS로 당사자만
grant select on public.applications, public.contracts, public.payments, public.notifications to authenticated;

grant insert (id, role, display_name, avatar_url), update (display_name, avatar_url)
  on public.profiles to authenticated;                       -- role은 가입 후 변경 불가
grant insert (profile_id, categories, regions, desired_pay, bio), update (categories, regions, desired_pay, bio)
  on public.freelancer_profiles to authenticated;
grant insert (freelancer_id, type, title, url, sort_order), update (type, title, url, sort_order), delete
  on public.portfolios to authenticated;
grant insert (title, category, event_start_at, event_end_at, region_sido, region_sigungu, venue_name, budget, description),
  update (title, category, event_start_at, event_end_at, region_sido, region_sigungu, venue_name, budget, description, status),
  delete on public.projects to authenticated;
grant insert (project_id, message, proposed_pay), update (message, status)
  on public.applications to authenticated;                   -- 제안 금액은 지원 후 변경 불가
grant update (read_at) on public.notifications to authenticated;
grant insert (contract_id, reviewee_id, rating, comment) on public.reviews to authenticated;
-- contracts, payments 는 쓰기 권한 없음 → 함수로만

-- ───────────── RLS ─────────────
alter table public.profiles enable row level security;
alter table public.freelancer_profiles enable row level security;
alter table public.portfolios enable row level security;
alter table public.projects enable row level security;
alter table public.applications enable row level security;
alter table public.contracts enable row level security;
alter table public.payments enable row level security;
alter table public.notifications enable row level security;
alter table public.reviews enable row level security;

create policy "공개 조회" on public.profiles for select using (true);
create policy "본인 생성" on public.profiles for insert to authenticated with check (id = (select auth.uid()));
create policy "본인 수정" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "공개 조회" on public.freelancer_profiles for select using (true);
create policy "프리랜서 본인 생성" on public.freelancer_profiles for insert to authenticated with check (
  profile_id = (select auth.uid())
  and exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'freelancer'));
create policy "본인 수정" on public.freelancer_profiles for update to authenticated
  using (profile_id = (select auth.uid())) with check (profile_id = (select auth.uid()));

create policy "공개 조회" on public.portfolios for select using (true);
create policy "본인 생성" on public.portfolios for insert to authenticated with check (freelancer_id = (select auth.uid()));
create policy "본인 수정" on public.portfolios for update to authenticated
  using (freelancer_id = (select auth.uid())) with check (freelancer_id = (select auth.uid()));
create policy "본인 삭제" on public.portfolios for delete to authenticated using (freelancer_id = (select auth.uid()));

create policy "공개 조회" on public.projects for select using (true);
create policy "의뢰인 등록" on public.projects for insert to authenticated with check (
  client_id = (select auth.uid()) and event_start_at > now()
  and exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'client'));
-- 모집중일 때만 수정 가능. closed 로 바꾸는 건 accept_application 만 가능
create policy "의뢰인 수정·취소" on public.projects for update to authenticated
  using (client_id = (select auth.uid()) and status = 'open')
  with check (client_id = (select auth.uid()) and status in ('open', 'cancelled'));
-- 지원서가 하나라도 있으면 FK 때문에 삭제 실패 → 화면에서는 '취소'로 유도
create policy "의뢰인 삭제" on public.projects for delete to authenticated
  using (client_id = (select auth.uid()) and status = 'open');

create policy "지원자·의뢰인 조회" on public.applications for select to authenticated using (
  freelancer_id = (select auth.uid())
  or exists (select 1 from public.projects p where p.id = project_id and p.client_id = (select auth.uid())));
create policy "모집중 프로젝트에 지원" on public.applications for insert to authenticated with check (
  freelancer_id = (select auth.uid()) and status = 'pending'
  and exists (select 1 from public.projects p where p.id = project_id and p.status = 'open' and p.event_start_at > now()));
create policy "지원자 수정·철회" on public.applications for update to authenticated
  using (freelancer_id = (select auth.uid()) and status = 'pending')
  with check (freelancer_id = (select auth.uid()) and status in ('pending', 'withdrawn'));

create policy "당사자 조회" on public.contracts for select to authenticated
  using ((select auth.uid()) in (client_id, freelancer_id));
create policy "당사자 조회" on public.payments for select to authenticated using (
  exists (select 1 from public.contracts c where c.id = contract_id and (select auth.uid()) in (c.client_id, c.freelancer_id)));

create policy "본인 조회" on public.notifications for select to authenticated using (user_id = (select auth.uid()));
create policy "본인 읽음 처리" on public.notifications for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "공개 조회" on public.reviews for select using (true);
create policy "완료된 계약의 상대방 평가" on public.reviews for insert to authenticated with check (
  reviewer_id = (select auth.uid())
  and exists (select 1 from public.contracts c where c.id = contract_id and c.status = 'completed'
    and ((c.client_id = reviewer_id and c.freelancer_id = reviewee_id)
      or (c.freelancer_id = reviewer_id and c.client_id = reviewee_id))));

-- ───────────── 알림 트리거 ─────────────
create function public.on_application_created() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.notifications (user_id, type, message, link)
  select p.client_id, 'application_received', '"' || p.title || '"에 새 지원자가 있습니다.', '/projects/' || p.id || '/applications'
  from public.projects p where p.id = new.project_id;
  return new;
end $$;
create trigger t_notify after insert on public.applications for each row execute function public.on_application_created();

create function public.on_review_created() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.notifications (user_id, type, message, link)
  values (new.reviewee_id, 'review_received', '새 평가가 등록되었습니다.', '/contracts/' || new.contract_id);
  return new;
end $$;
create trigger t_notify after insert on public.reviews for each row execute function public.on_review_created();

-- 프로젝트 취소 시 대기 중 지원서 자동 거절 + 알림
create function public.on_project_cancelled() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  with r as (
    update public.applications set status = 'rejected'
    where project_id = new.id and status = 'pending' returning freelancer_id)
  insert into public.notifications (user_id, type, message, link)
  select freelancer_id, 'application_rejected', '"' || new.title || '" 모집이 취소되었습니다.', '/applications' from r;
  return new;
end $$;
create trigger t_cancelled after update of status on public.projects for each row
  when (new.status = 'cancelled' and old.status <> 'cancelled') execute function public.on_project_cancelled();

-- ───────────── D. 수락 / 거절 / 완료 / 계약 취소 ─────────────
-- 수락: 지원서 수락 + 나머지 자동 거절 + 모집 마감 + 계약 생성을 한 번에
create function public.accept_application(p_application_id uuid) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_app public.applications; v_project public.projects; v_contract_id uuid;
begin
  select p.* into v_project from public.projects p
    join public.applications a on a.project_id = p.id
    where a.id = p_application_id and p.client_id = auth.uid() for update of p;
  if not found then raise exception 'NOT_FOUND_OR_FORBIDDEN'; end if;
  if v_project.status <> 'open' then raise exception 'PROJECT_NOT_OPEN'; end if;

  update public.applications set status = 'accepted'
    where id = p_application_id and status = 'pending' returning * into v_app;
  if not found then raise exception 'APPLICATION_NOT_PENDING'; end if;

  update public.projects set status = 'closed' where id = v_project.id;
  insert into public.contracts (project_id, application_id, client_id, freelancer_id, amount)
    values (v_project.id, v_app.id, v_project.client_id, v_app.freelancer_id, v_app.proposed_pay)
    returning id into v_contract_id;
  insert into public.notifications (user_id, type, message, link)
    values (v_app.freelancer_id, 'application_accepted', '"' || v_project.title || '" 지원이 수락되었습니다.', '/contracts/' || v_contract_id);

  with r as (
    update public.applications set status = 'rejected'
    where project_id = v_project.id and status = 'pending' returning freelancer_id)
  insert into public.notifications (user_id, type, message, link)
    select freelancer_id, 'application_rejected', '"' || v_project.title || '" 모집이 마감되었습니다.', '/applications' from r;
  return v_contract_id;
end $$;

create function public.reject_application(p_application_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare v_freelancer uuid; v_title text;
begin
  update public.applications a set status = 'rejected' from public.projects p
    where a.id = p_application_id and p.id = a.project_id and p.client_id = auth.uid() and a.status = 'pending'
    returning a.freelancer_id, p.title into v_freelancer, v_title;
  if not found then raise exception 'NOT_FOUND_OR_FORBIDDEN'; end if;
  insert into public.notifications (user_id, type, message, link)
    values (v_freelancer, 'application_rejected', '"' || v_title || '" 지원이 거절되었습니다.', '/applications');
end $$;

-- 완료: 의뢰인만, 결제된(in_progress) 계약만
create function public.complete_contract(p_contract_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare v_freelancer uuid;
begin
  update public.contracts set status = 'completed'
    where id = p_contract_id and client_id = auth.uid() and status = 'in_progress' returning freelancer_id into v_freelancer;
  if not found then raise exception 'CONTRACT_NOT_IN_PROGRESS'; end if;
  insert into public.notifications (user_id, type, message, link)
    values (v_freelancer, 'contract_completed', '계약이 완료되었습니다. 상대방을 평가해 주세요.', '/contracts/' || p_contract_id);
end $$;

-- 결제 전 취소: 양쪽 다 가능. 프로젝트는 다시 모집중으로
create function public.cancel_contract(p_contract_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare v public.contracts;
begin
  update public.contracts set status = 'cancelled'
    where id = p_contract_id and auth.uid() in (client_id, freelancer_id) and status = 'pending_payment' returning * into v;
  if not found then raise exception 'CONTRACT_NOT_CANCELLABLE'; end if;
  update public.payments set status = 'failed' where contract_id = v.id and status = 'ready';
  update public.applications set status = 'withdrawn' where id = v.application_id;
  update public.projects set status = 'open' where id = v.project_id;
  insert into public.notifications (user_id, type, message, link)
    values (case when auth.uid() = v.client_id then v.freelancer_id else v.client_id end,
      'contract_cancelled', '결제 전 계약이 취소되었습니다.', '/contracts/' || v.id);
end $$;

-- ───────────── E. 결제 ─────────────
-- 결제창 띄우기 직전 호출. 금액은 브라우저가 아니라 계약에서 가져옴
create function public.prepare_payment(p_contract_id uuid) returns table (order_id text, amount integer)
language plpgsql security definer set search_path = '' as $$
declare v public.contracts;
begin
  select * into v from public.contracts c
    where c.id = p_contract_id and c.client_id = auth.uid() and c.status = 'pending_payment' for update;
  if not found then raise exception 'CONTRACT_NOT_PAYABLE'; end if;
  update public.payments p set status = 'failed' where p.contract_id = v.id and p.status = 'ready';
  return query insert into public.payments as p (contract_id, order_id, amount)
    values (v.id, 'order_' || replace(gen_random_uuid()::text, '-', ''), v.amount)
    returning p.order_id, p.amount;
end $$;

-- PG 승인 성공 후 서버(secret key)만 호출. 같은 요청이 두 번 와도 안전
create function public.confirm_payment(p_order_id text, p_payment_key text, p_amount integer, p_method text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_pay public.payments; v_contract public.contracts;
begin
  -- 잠금 순서: 계약 → 결제 (cancel_contract, prepare_payment 와 동일하게)
  select c.* into v_contract from public.contracts c
    join public.payments p on p.contract_id = c.id where p.order_id = p_order_id for update of c;
  if not found then raise exception 'ORDER_NOT_FOUND'; end if;
  select * into v_pay from public.payments where order_id = p_order_id for update;
  if v_pay.amount <> p_amount then raise exception 'AMOUNT_MISMATCH'; end if;
  if v_pay.status = 'done' and v_pay.payment_key = p_payment_key then return v_contract.id; end if;
  if v_pay.status <> 'ready' or v_contract.status <> 'pending_payment' then raise exception 'PAYMENT_NOT_READY'; end if;

  update public.payments set status = 'done', payment_key = p_payment_key, method = p_method, approved_at = now() where id = v_pay.id;
  update public.contracts set status = 'in_progress' where id = v_contract.id;
  insert into public.notifications (user_id, type, message, link)
    values (v_contract.freelancer_id, 'payment_done', '결제가 완료되어 계약이 시작되었습니다.', '/contracts/' || v_contract.id);
  return v_contract.id;
end $$;

-- 함수 실행 권한
revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.accept_application(uuid), public.reject_application(uuid),
  public.complete_contract(uuid), public.cancel_contract(uuid), public.prepare_payment(uuid) to authenticated;
grant execute on function public.confirm_payment(text, text, integer, text) to service_role;
