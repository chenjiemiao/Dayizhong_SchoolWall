-- ============================================================
-- 达一中校园墙 · 圣诞翻翻乐排行榜（v22）
-- 用法：Supabase 控制台 → SQL Editor → 新建查询 → 整段粘进去 → Run
-- 可以重复执行，不会破坏已有数据。
-- 跑完后记得上传新版函数：supabase-api-第二十八版.ts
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
