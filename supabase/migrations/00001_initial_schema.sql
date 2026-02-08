-- ============================================================
-- 도파민의 민족 — 초기 DB 스키마
-- ============================================================

-- 1. users 테이블 (Supabase Auth 확장)
create table public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  nickname text not null,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.users enable row level security;

-- 2. stations 테이블
create table public.stations (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  invite_code text unique not null default encode(gen_random_bytes(6), 'hex'),
  created_by uuid not null references public.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.stations enable row level security;

-- 3. station_members 테이블
create table public.station_members (
  id uuid primary key default gen_random_uuid(),
  station_id uuid not null references public.stations(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  role text not null default 'member' check (role in ('owner', 'member')),
  joined_at timestamptz not null default now(),
  unique(station_id, user_id)
);

alter table public.station_members enable row level security;

-- 4. game_types 테이블
create table public.game_types (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  description text
);

alter table public.game_types enable row level security;

-- 시드 데이터
insert into public.game_types (slug, name, description) values
  ('crocodile', '악어이빨', '차례대로 이빨을 눌러 함정을 피하는 게임'),
  ('random-pick', '랜덤뽑기', '참여자 중 랜덤으로 1명을 선정하는 게임');

-- 5. game_sessions 테이블
create table public.game_sessions (
  id uuid primary key default gen_random_uuid(),
  station_id uuid not null references public.stations(id) on delete cascade,
  game_type_id uuid not null references public.game_types(id),
  bet_amount integer not null check (bet_amount > 0),
  status text not null default 'completed' check (status in ('in_progress', 'completed')),
  created_by uuid not null references public.users(id),
  created_at timestamptz not null default now()
);

alter table public.game_sessions enable row level security;

-- 6. game_participants 테이블
create table public.game_participants (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.game_sessions(id) on delete cascade,
  user_id uuid not null references public.users(id),
  result text not null check (result in ('win', 'lose')),
  dopamine_change integer not null default 0,
  unique(session_id, user_id)
);

alter table public.game_participants enable row level security;

-- 7. manual_entries 테이블
create table public.manual_entries (
  id uuid primary key default gen_random_uuid(),
  station_id uuid not null references public.stations(id) on delete cascade,
  from_user uuid not null references public.users(id),
  to_user uuid not null references public.users(id),
  amount integer not null check (amount > 0),
  description text,
  created_at timestamptz not null default now()
);

alter table public.manual_entries enable row level security;

-- ============================================================
-- SECURITY DEFINER 함수 (RLS 무한재귀 방지)
-- ============================================================

create or replace function public.get_my_station_ids()
returns setof uuid
language sql
security definer
stable
as $$
  select station_id from public.station_members where user_id = auth.uid();
$$;

create or replace function public.get_my_owned_station_ids()
returns setof uuid
language sql
security definer
stable
as $$
  select station_id from public.station_members where user_id = auth.uid() and role = 'owner';
$$;

create or replace function public.get_station_id_by_invite_code(code text)
returns uuid
language sql
security definer
stable
as $$
  select id from public.stations where invite_code = code limit 1;
$$;

-- ============================================================
-- RLS 정책
-- ============================================================

-- users
create policy "users: 본인 조회" on public.users for select using (id = auth.uid());
create policy "users: 같은 스테이션 멤버 조회" on public.users for select using (
  id in (
    select user_id from public.station_members
    where station_id in (select public.get_my_station_ids())
  )
);
create policy "users: 본인 insert" on public.users for insert with check (id = auth.uid());
create policy "users: 본인 update" on public.users for update using (id = auth.uid());

-- stations
create policy "stations: 멤버 조회" on public.stations for select using (
  id in (select public.get_my_station_ids())
);
create policy "stations: 생성자 조회" on public.stations for select using (
  created_by = auth.uid()
);
create policy "stations: 인증 유저 생성" on public.stations for insert with check (
  created_by = auth.uid()
);
create policy "stations: owner만 수정" on public.stations for update using (
  id in (select public.get_my_owned_station_ids())
);
create policy "stations: owner만 삭제" on public.stations for delete using (
  id in (select public.get_my_owned_station_ids())
);

-- station_members
create policy "station_members: 같은 스테이션 멤버 조회" on public.station_members for select using (
  station_id in (select public.get_my_station_ids())
);
create policy "station_members: 본인 추가" on public.station_members for insert with check (
  user_id = auth.uid()
);
create policy "station_members: 본인 탈퇴" on public.station_members for delete using (
  user_id = auth.uid()
);
create policy "station_members: owner가 멤버 제거" on public.station_members for delete using (
  station_id in (select public.get_my_owned_station_ids())
);

-- game_types
create policy "game_types: 전체 공개" on public.game_types for select using (true);

-- game_sessions
create policy "game_sessions: 스테이션 멤버 조회" on public.game_sessions for select using (
  station_id in (select public.get_my_station_ids())
);
create policy "game_sessions: 스테이션 멤버 생성" on public.game_sessions for insert with check (
  station_id in (select public.get_my_station_ids())
);
create policy "game_sessions: 생성자 삭제" on public.game_sessions for delete using (
  created_by = auth.uid()
);

-- game_participants
create policy "game_participants: 스테이션 멤버 조회" on public.game_participants for select using (
  session_id in (
    select id from public.game_sessions
    where station_id in (select public.get_my_station_ids())
  )
);
create policy "game_participants: 스테이션 멤버 생성" on public.game_participants for insert with check (
  session_id in (
    select id from public.game_sessions
    where station_id in (select public.get_my_station_ids())
  )
);

-- manual_entries
create policy "manual_entries: 스테이션 멤버 조회" on public.manual_entries for select using (
  station_id in (select public.get_my_station_ids())
);
create policy "manual_entries: 스테이션 멤버 생성 (from=self)" on public.manual_entries for insert with check (
  station_id in (select public.get_my_station_ids()) and from_user = auth.uid()
);
create policy "manual_entries: 본인 삭제" on public.manual_entries for delete using (
  from_user = auth.uid()
);

-- ============================================================
-- 인덱스 (RLS 서브쿼리 성능)
-- ============================================================

create index idx_station_members_user_id on public.station_members(user_id);
create index idx_station_members_station_id on public.station_members(station_id);
create index idx_game_sessions_station_id on public.game_sessions(station_id);
create index idx_game_participants_session_id on public.game_participants(session_id);
create index idx_manual_entries_station_id on public.manual_entries(station_id);
