-- 校园墙 V20：账户补充生日与学部字段（在 Supabase SQL Editor 运行一次即可）
ALTER TABLE accounts ADD COLUMN IF NOT EXISTS birthday text DEFAULT '';
ALTER TABLE accounts ADD COLUMN IF NOT EXISTS school_section text DEFAULT '';

-- 注册申请也要存生日和学部
ALTER TABLE account_requests ADD COLUMN IF NOT EXISTS birthday text DEFAULT '';
ALTER TABLE account_requests ADD COLUMN IF NOT EXISTS school_section text DEFAULT '';
-- 帖子表情回应：{ "👍": ["username1", ...], ... }
ALTER TABLE posts ADD COLUMN IF NOT EXISTS reactions jsonb DEFAULT '{}'::jsonb;

-- 投票帖：问题、选项（字符串数组）、投票记录（{"0":["u1"],...}）
ALTER TABLE posts ADD COLUMN IF NOT EXISTS poll_question text DEFAULT '';
ALTER TABLE posts ADD COLUMN IF NOT EXISTS poll_options jsonb DEFAULT '[]'::jsonb;
ALTER TABLE posts ADD COLUMN IF NOT EXISTS poll_votes jsonb DEFAULT '{}'::jsonb;

-- 结构化失物招领
ALTER TABLE posts ADD COLUMN IF NOT EXISTS lf_type text DEFAULT '';
ALTER TABLE posts ADD COLUMN IF NOT EXISTS lf_place text DEFAULT '';
ALTER TABLE posts ADD COLUMN IF NOT EXISTS lf_time text DEFAULT '';
ALTER TABLE posts ADD COLUMN IF NOT EXISTS lf_contact text DEFAULT '';

-- 匿名向指定用户提问并公开回答
CREATE TABLE IF NOT EXISTS questions (
  id text PRIMARY KEY,
  target text NOT NULL,
  content text NOT NULL,
  asker text DEFAULT '',
  anonymous boolean DEFAULT true,
  answer text DEFAULT '',
  answered_at bigint DEFAULT 0,
  created_at bigint NOT NULL,
  status text DEFAULT 'approved'
);

-- 小卖部单品评分（每人每个单品一票，可改分）
CREATE TABLE IF NOT EXISTS item_ratings (
  id text PRIMARY KEY,
  item text NOT NULL,
  username text NOT NULL,
  score int NOT NULL,
  updated_at bigint NOT NULL
);

-- 小卖部预设单品：由后台提前列好，用户只能给这些单品打分
CREATE TABLE IF NOT EXISTS shop_items (
  name text PRIMARY KEY,
  category text DEFAULT '饮品',
  created_at bigint NOT NULL,
  added_by text DEFAULT 'admin'
);
ALTER TABLE shop_items ADD COLUMN IF NOT EXISTS category text DEFAULT '饮品';
-- 小卖部单品投稿：用户发现漏了预设单品时提交，后台审核通过后自动加入评分榜
CREATE TABLE IF NOT EXISTS shop_item_submissions (
  id text PRIMARY KEY,
  name text NOT NULL,
  category text DEFAULT '饮品',
  note text DEFAULT '',
  username text DEFAULT '',
  status text DEFAULT 'pending',
  created_at bigint NOT NULL
);
ALTER TABLE shop_item_submissions ADD COLUMN IF NOT EXISTS category text DEFAULT '饮品';

-- 校园墙月报（每月只自动发一次）
CREATE TABLE IF NOT EXISTS monthly_reports (
  month text PRIMARY KEY,
  summary jsonb DEFAULT '{}'::jsonb,
  created_at bigint NOT NULL
);

-- 安全加固：限流计数表（参考旧 CloudBase 方案）
CREATE TABLE IF NOT EXISTS rate_limits (
  key text PRIMARY KEY,
  count int DEFAULT 0,
  reset bigint DEFAULT 0
);
-- 验证码表（若还没有则补上）
CREATE TABLE IF NOT EXISTS captchas (
  id text PRIMARY KEY,
  answer text,
  exp bigint,
  created_at bigint
);

-- 修复：Edge Function 使用 service_role 访问上述新建表，需要显式授权（否则报 permission denied for table questions 等）
GRANT USAGE ON SCHEMA public TO service_role;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL PRIVILEGES ON TABLES TO service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL PRIVILEGES ON SEQUENCES TO service_role;
