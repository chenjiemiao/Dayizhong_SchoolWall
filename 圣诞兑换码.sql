-- ============================================================
-- 达一中校园墙 · 圣诞集章兑换码（v23）
-- 用法：Supabase 控制台 → SQL Editor → 新建查询 → 整段粘进去 → Run
-- 可以重复执行，不会破坏已有数据。
-- 跑完后记得上传新版函数：supabase-api-第三十四版.ts
-- ============================================================

create table if not exists public.xmas_claim_codes (
  code        text primary key,
  username    text not null,
  year        int  not null,
  used        boolean not null default false,
  created_at  bigint,
  used_at     bigint,
  unique (username, year)
);

create index if not exists xmas_claim_codes_user_year_idx
  on public.xmas_claim_codes (username, year);

alter table public.xmas_claim_codes enable row level security;

grant usage on schema public to service_role;
grant select, insert, update, delete on table public.xmas_claim_codes to service_role;
