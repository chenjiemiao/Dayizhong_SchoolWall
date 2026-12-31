-- ============================================================
-- 达一中校园墙 · 春节「喜气洋洋 · 新春集福」（v24）
-- 春节集福兑换码 + 爆竹驱年兽排行榜
-- 用法：Supabase 控制台 → SQL Editor → 新建查询 → 整段粘进去 → Run
-- 可以重复执行，不会破坏已有数据。
-- 跑完后记得上传新版函数：supabase-api-第三十六版.ts
-- ============================================================

-- 春节集福：绑定账号的一次性兑换码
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

-- 爆竹驱年兽：每人的最高分与最高连击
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
