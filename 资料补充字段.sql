-- 校园墙 V20：账户补充生日与学部字段（在 Supabase SQL Editor 运行一次即可）
ALTER TABLE accounts ADD COLUMN IF NOT EXISTS birthday text DEFAULT '';
ALTER TABLE accounts ADD COLUMN IF NOT EXISTS school_section text DEFAULT '';
