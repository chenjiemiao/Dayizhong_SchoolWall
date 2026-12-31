-- ============================================================
-- 达一中校园墙 · 数据库升级（v21：私信 / 关注 / 浏览量）
-- 用法：Supabase 控制台 → SQL Editor → 新建查询 → 整段粘进去 → Run
-- 可以重复执行，不会破坏已有数据。
-- ============================================================

-- 1. 帖子浏览量
alter table posts add column if not exists views bigint default 0;

-- 2. 关注关系
create table if not exists follows (
  id          bigserial primary key,
  follower    text not null,
  following   text not null,
  created_at  bigint,
  unique (follower, following)
);
create index if not exists follows_follower_idx  on follows (follower);
create index if not exists follows_following_idx on follows (following);

-- 3. 私信
create table if not exists dms (
  id          bigserial primary key,
  pair        text not null,      -- 两个用户名排序后用 | 拼起来，方便一次查全整个会话
  from_user   text not null,
  to_user     text not null,
  text        text not null,
  read        boolean default false,
  created_at  bigint
);
create index if not exists dms_pair_idx on dms (pair, created_at);
create index if not exists dms_to_idx   on dms (to_user, read);

-- 4. 私信撤回（留「撤回了一条消息」的痕迹，不真删）
alter table dms add column if not exists recalled boolean default false;

-- 5. 帖子标签（发帖时选的那几个，最多 3 个，和"分类"是两回事）
alter table posts add column if not exists tags jsonb default '[]'::jsonb;

-- 6. 这两张新表只走 Edge Function（service_role），不需要给 anon 开权限
alter table follows enable row level security;
alter table dms     enable row level security;

-- 7. 给后端（service_role）授权：新建的表不会自动拿到权限，
--    不跑这段，关注 / 私信会报「这个功能要先在 SQL Editor 里跑一次升级脚本」
grant usage on schema public to service_role;
grant select, insert, update, delete on table public.follows to service_role;
grant select, insert, update, delete on table public.dms     to service_role;
grant usage, select on all sequences in schema public to service_role;

-- ============================================================
-- v22：圣诞翻翻乐排行榜
-- ============================================================

create table if not exists public.xmas_game_scores (
  id          bigserial primary key,
  year        int  not null,
  username    text not null,
  time_ms     int  not null,
  moves       int  not null,
  created_at  bigint,
  updated_at  bigint,
  unique (year, username)
);

create index if not exists xmas_game_scores_year_time_idx
  on public.xmas_game_scores (year, time_ms, moves);

alter table public.xmas_game_scores enable row level security;

grant usage on schema public to service_role;
grant select, insert, update, delete on table public.xmas_game_scores to service_role;
grant usage, select on all sequences in schema public to service_role;


-- ============================================================
-- v23：初雪之约头衔星级（1–3 星）
-- ============================================================


create table if not exists public.xmas_title_stars (
  username   text primary key,
  stars      int  not null default 1,
  last_year  int  not null,
  updated_at bigint
);

alter table public.xmas_title_stars enable row level security;

grant usage on schema public to service_role;
grant select, insert, update, delete on table public.xmas_title_stars to service_role;

-- ============================================================
-- v24：全头衔通用星级（1–3 星）
-- ============================================================

create table if not exists public.title_stars (
  username   text not null,
  title_key  text not null,
  stars      int  not null default 1,
  last_year  int  not null,
  updated_at bigint,
  primary key (username, title_key)
);

create index if not exists title_stars_user_idx
  on public.title_stars (username);

alter table public.title_stars enable row level security;

grant usage on schema public to service_role;
grant select, insert, update, delete on table public.title_stars to service_role;

-- ============================================================
-- v24：春节「喜气洋洋 · 新春集福」
-- ============================================================

create table if not exists public.spring_claim_codes (
  code        text primary key,
  username    text not null,
  year        int  not null,
  used        boolean not null default false,
  created_at  bigint,
  used_at     bigint,
  unique (username, year)
);

create index if not exists spring_claim_codes_user_year_idx
  on public.spring_claim_codes (username, year);

alter table public.spring_claim_codes enable row level security;

grant usage on schema public to service_role;
grant select, insert, update, delete on table public.spring_claim_codes to service_role;

create table if not exists public.spring_game_scores (
  id           bigserial primary key,
  year         int  not null,
  username     text not null,
  score        int  not null default 0,
  hits         int  not null default 0,
  max_combo    int  not null default 0,
  duration_ms  int  not null default 30000,
  created_at   bigint,
  updated_at   bigint,
  unique (year, username)
);

create index if not exists spring_game_scores_year_rank_idx
  on public.spring_game_scores (year, score desc, max_combo desc, updated_at asc);

alter table public.spring_game_scores enable row level security;

grant usage on schema public to service_role;
grant select, insert, update, delete on table public.spring_game_scores to service_role;
grant usage, select on all sequences in schema public to service_role;
