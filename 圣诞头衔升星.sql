-- ============================================================
-- 达一中校园墙 · 初雪之约头衔星级（v23）
-- 1–3 星，对应初中三年；每年再次完成圣诞活动并发放时升 1 星，满 3 星封顶。
-- 用法：Supabase 控制台 → SQL Editor → 新建查询 → 整段粘进去 → Run
-- 可以重复执行，不会破坏已有数据。
-- 跑完后记得上传新版函数：supabase-api-第二十九版.ts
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
