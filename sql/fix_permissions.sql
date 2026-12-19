-- ============================================================
-- 权限修复脚本（表已建好但读写被拒时执行）
-- 使用方法：Supabase 控制台 → SQL Editor → New query → 粘贴全部 → Run
-- 说明：只授予表的基础权限；具体行级访问仍由 RLS 策略控制，安全不受影响
-- ============================================================

-- 1. 授予 schema 使用权
grant usage on schema public to anon, authenticated;

-- 2. 授予所有表的读写权限（RLS 会进一步限制）
grant select, insert, update, delete on all tables in schema public to anon, authenticated;

-- 3. 授予自增序列权限（id 自动生成需要）
grant usage, select on all sequences in schema public to anon, authenticated;

-- 4. 设置默认权限，以后新建表自动授权
alter default privileges in schema public grant select, insert, update, delete on tables to anon, authenticated;
alter default privileges in schema public grant usage, select on sequences to anon, authenticated;

-- 5. 授予函数的执行权限（PostgREST RPC 需要）
grant execute on all functions in schema public to anon, authenticated;
