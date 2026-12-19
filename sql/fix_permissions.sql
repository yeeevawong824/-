-- ============================================================
-- 一键修复脚本：补表权限 + 补 RLS 策略（可重复执行，不会报错）
-- 使用方法：Supabase 控制台 → 左侧 SQL Editor → New query → 粘贴全部 → Run
-- 症状：表单提交报 42501 permission denied / 页面读不到帖子和活动
-- 说明：GRANT 只给表的基础权限，行级访问仍由 RLS 策略控制
-- ============================================================

-- ---------- 1. 基础权限 ----------
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to anon, authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;
grant execute on all functions in schema public to anon, authenticated;

alter default privileges in schema public grant select, insert, update, delete on tables to anon, authenticated;
alter default privileges in schema public grant usage, select on sequences to anon, authenticated;

-- ---------- 2. 重建 RLS 策略（先删后建，保证幂等） ----------
alter table public.contact_messages       enable row level security;
alter table public.activity_signups       enable row level security;
alter table public.activities             enable row level security;
alter table public.forum_posts            enable row level security;
alter table public.forum_replies          enable row level security;
alter table public.volunteer_applications enable row level security;
alter table public.job_applications       enable row level security;

-- 访客可新增（提交表单/发帖/回帖/报名）
drop policy if exists "anon_insert_contact"       on public.contact_messages;
drop policy if exists "anon_insert_signup"        on public.activity_signups;
drop policy if exists "anon_insert_activity"      on public.activities;
drop policy if exists "anon_insert_post"          on public.forum_posts;
drop policy if exists "anon_insert_reply"         on public.forum_replies;
drop policy if exists "anon_insert_volunteer"     on public.volunteer_applications;
drop policy if exists "anon_insert_job"           on public.job_applications;

create policy "anon_insert_contact"       on public.contact_messages       for insert to anon with check (true);
create policy "anon_insert_signup"        on public.activity_signups       for insert to anon with check (true);
create policy "anon_insert_activity"      on public.activities             for insert to anon with check (true);
create policy "anon_insert_post"          on public.forum_posts            for insert to anon with check (true);
create policy "anon_insert_reply"         on public.forum_replies          for insert to anon with check (true);
create policy "anon_insert_volunteer"     on public.volunteer_applications for insert to anon with check (true);
create policy "anon_insert_job"           on public.job_applications       for insert to anon with check (true);

-- 隐私表：只有登录管理员可读/改状态/删除
drop policy if exists "auth_read_contact"    on public.contact_messages;
drop policy if exists "auth_update_contact"  on public.contact_messages;
drop policy if exists "auth_delete_contact"  on public.contact_messages;
drop policy if exists "auth_read_signup"     on public.activity_signups;
drop policy if exists "auth_update_signup"   on public.activity_signups;
drop policy if exists "auth_delete_signup"   on public.activity_signups;
drop policy if exists "auth_read_volunteer"  on public.volunteer_applications;
drop policy if exists "auth_update_volunteer" on public.volunteer_applications;
drop policy if exists "auth_delete_volunteer" on public.volunteer_applications;
drop policy if exists "auth_read_job"        on public.job_applications;
drop policy if exists "auth_update_job"      on public.job_applications;
drop policy if exists "auth_delete_job"      on public.job_applications;

create policy "auth_read_contact"         on public.contact_messages       for select to authenticated using (true);
create policy "auth_update_contact"       on public.contact_messages       for update to authenticated using (true) with check (true);
create policy "auth_delete_contact"       on public.contact_messages       for delete to authenticated using (true);
create policy "auth_read_signup"          on public.activity_signups       for select to authenticated using (true);
create policy "auth_update_signup"        on public.activity_signups       for update to authenticated using (true) with check (true);
create policy "auth_delete_signup"        on public.activity_signups       for delete to authenticated using (true);
create policy "auth_read_volunteer"       on public.volunteer_applications for select to authenticated using (true);
create policy "auth_update_volunteer"     on public.volunteer_applications for update to authenticated using (true) with check (true);
create policy "auth_delete_volunteer"     on public.volunteer_applications for delete to authenticated using (true);
create policy "auth_read_job"             on public.job_applications       for select to authenticated using (true);
create policy "auth_update_job"           on public.job_applications       for update to authenticated using (true) with check (true);
create policy "auth_delete_job"           on public.job_applications       for delete to authenticated using (true);

-- 公开内容：所有人可读，管理员可管理
drop policy if exists "anon_read_activity"    on public.activities;
drop policy if exists "anon_read_post"        on public.forum_posts;
drop policy if exists "anon_read_reply"       on public.forum_replies;
drop policy if exists "auth_update_activity"  on public.activities;
drop policy if exists "auth_delete_activity"  on public.activities;
drop policy if exists "auth_update_post"      on public.forum_posts;
drop policy if exists "auth_delete_post"      on public.forum_posts;
drop policy if exists "auth_update_reply"     on public.forum_replies;
drop policy if exists "auth_delete_reply"     on public.forum_replies;

create policy "anon_read_activity"        on public.activities             for select to anon, authenticated using (true);
create policy "anon_read_post"            on public.forum_posts            for select to anon, authenticated using (true);
create policy "anon_read_reply"           on public.forum_replies          for select to anon, authenticated using (true);
create policy "auth_update_activity"      on public.activities             for update to authenticated using (true) with check (true);
create policy "auth_delete_activity"      on public.activities             for delete to authenticated using (true);
create policy "auth_update_post"          on public.forum_posts            for update to authenticated using (true) with check (true);
create policy "auth_delete_post"          on public.forum_posts            for delete to authenticated using (true);
create policy "auth_update_reply"         on public.forum_replies          for update to authenticated using (true) with check (true);
create policy "auth_delete_reply"         on public.forum_replies          for delete to authenticated using (true);

-- ---------- 3. 验证：下面两条应各返回一行，且值为 YES ----------
-- select relname, relrowsecurity as rls_on from pg_class where relname in ('forum_posts','forum_replies');
-- select table_name, privilege_type from information_schema.role_table_grants
--   where grantee = 'anon' and table_name = 'forum_posts' order by privilege_type;
