-- ============================================================
-- 达一中校园墙 · 全头衔三星机制（v24）
-- 所有头衔都支持 1–3 星：首次获得 1 星，之后每跨一年再次获得同一头衔升 1 星，3 星封顶。
-- 同一年度重复发放不重复加星；收回头衔时清除该头衔星级，重新获得从 1 星开始。
-- 初雪之约仍沿用 xmas_title_stars（由圣诞活动按活动年份自动升星），本表负责其余全部头衔。
-- 用法：Supabase 控制台 → SQL Editor → 新建查询 → 整段粘进去 → Run
-- 可以重复执行，不会破坏已有数据。
-- 跑完后记得上传新版函数：supabase-api-第三十五版.ts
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
