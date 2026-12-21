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
