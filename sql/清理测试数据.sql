-- ============================================================
-- 清理连通性验证产生的测试记录（精确按 id/特征删除，不碰真实内容）
-- 用法：Supabase → SQL Editor → 粘贴全部 → Run
-- ============================================================

-- 公开表：仅删除 AI 验证时插入的假活动 / 假帖子 / 假回帖
delete from public.activities   where id in (3, 4, 5, 6, 7);
delete from public.forum_replies where id in (7, 9);
delete from public.forum_posts  where id in (6, 7, 8);

-- 隐私表：验证记录（anon 无读/删策略，需在 SQL Editor 以管理员权限清理）
delete from public.contact_messages       where name in ('连通测试', '最终验证', '验证', 'x');
delete from public.activity_signups       where name in ('连通测试', '最终验证', '验证', 'x');
delete from public.volunteer_applications where name in ('连通测试', '最终验证', '验证', 'x');
delete from public.job_applications       where name in ('连通测试', '最终验证', '验证', 'x');

-- ============================================================
-- 保留的真实数据（请勿删除）：
--   forum_posts   id=3「欢迎大家来到社区」、id=4「助听器要去医院配吗？」
--   forum_replies id=2 / 4 / 5
-- ============================================================
