-- ============================================================
-- 听见彼此 · 听障帮扶平台 - Supabase 数据库表结构
-- 使用方法：登录 Supabase 控制台 → 左侧 SQL Editor → 粘贴本文件全部内容 → 点击 Run
-- ⚠️ 本脚本仅用于【首次建表】，表和策略已存在时不要运行！
-- ⚠️ 新增功能（帖子配图 / 作者自助删帖）请运行 add_post_images_and_delete.sql
-- ============================================================

-- ---------- 1. 联系留言 ----------
create table if not exists public.contact_messages (
  id bigint generated always as identity primary key,
  name text not null,
  contact text not null,
  message text not null,
  status text not null default '待处理',
  created_at timestamptz not null default now()
);

-- ---------- 2. 活动报名 ----------
create table if not exists public.activity_signups (
  id bigint generated always as identity primary key,
  activity_title text not null,
  name text not null,
  contact text not null,
  status text not null default '待处理',
  created_at timestamptz not null default now()
);

-- ---------- 3. 用户发布的活动 ----------
create table if not exists public.activities (
  id bigint generated always as identity primary key,
  title text not null,
  activity_time text not null,
  location text not null,
  summary text not null,
  tag text not null default '社区发布 · 欢迎报名',
  status text not null default '正常',
  created_at timestamptz not null default now()
);

-- ---------- 4. 社群帖子 ----------
create table if not exists public.forum_posts (
  id bigint generated always as identity primary key,
  topic text not null,
  author text not null,
  avatar text not null default '我',
  title text not null,
  content text not null,
  image_urls text[] not null default '{}',
  owner_token text,
  status text not null default '正常',
  created_at timestamptz not null default now()
);

-- ---------- 5. 帖子回复（叠楼） ----------
create table if not exists public.forum_replies (
  id bigint generated always as identity primary key,
  post_id bigint not null,
  floor integer not null,
  author text not null,
  content text not null,
  quote text,
  status text not null default '正常',
  created_at timestamptz not null default now(),
  constraint fk_forum_replies_post foreign key (post_id)
    references public.forum_posts(id) on delete cascade
);

-- ---------- 6. 志愿者报名 ----------
create table if not exists public.volunteer_applications (
  id bigint generated always as identity primary key,
  name text not null,
  sign_level text not null,
  availability text not null,
  contact text not null,
  status text not null default '待处理',
  created_at timestamptz not null default now()
);

-- ---------- 7. 求职投递 ----------
create table if not exists public.job_applications (
  id bigint generated always as identity primary key,
  job_title text not null,
  name text not null,
  contact text not null,
  status text not null default '待处理',
  created_at timestamptz not null default now()
);

-- ============================================================
-- 基础表权限（GRANT）
-- 新建 Supabase 项目默认不授予表权限，必须显式授予，否则所有读写都会被拒绝
-- 具体能看/能改哪些行，由下面的 RLS 策略进一步控制
-- ============================================================
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to anon, authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;
alter default privileges in schema public grant select, insert, update, delete on tables to anon, authenticated;
alter default privileges in schema public grant usage, select on sequences to anon, authenticated;

-- ============================================================
-- 行级安全策略（RLS）
-- 原则：
--   * 所有表都允许访客(anon)新增记录 —— 这样用户能提交信息
--   * 隐私表（留言/报名/志愿者/求职）只允许已登录管理员读取
--   * 公开表（活动/帖子/回复）允许所有人读取 —— 社群内容需要公开展示
-- ============================================================

alter table public.contact_messages       enable row level security;
alter table public.activity_signups       enable row level security;
alter table public.activities             enable row level security;
alter table public.forum_posts            enable row level security;
alter table public.forum_replies          enable row level security;
alter table public.volunteer_applications enable row level security;
alter table public.job_applications       enable row level security;

-- 先删后建，保证本脚本可重复执行不报错
drop policy if exists "anon_insert_contact"       on public.contact_messages;
drop policy if exists "anon_insert_signup"        on public.activity_signups;
drop policy if exists "anon_insert_activity"      on public.activities;
drop policy if exists "anon_insert_post"          on public.forum_posts;
drop policy if exists "anon_insert_reply"         on public.forum_replies;
drop policy if exists "anon_insert_volunteer"     on public.volunteer_applications;
drop policy if exists "anon_insert_job"           on public.job_applications;
drop policy if exists "auth_read_contact"         on public.contact_messages;
drop policy if exists "auth_update_contact"       on public.contact_messages;
drop policy if exists "auth_delete_contact"       on public.contact_messages;
drop policy if exists "auth_read_signup"          on public.activity_signups;
drop policy if exists "auth_update_signup"        on public.activity_signups;
drop policy if exists "auth_delete_signup"        on public.activity_signups;
drop policy if exists "auth_read_volunteer"       on public.volunteer_applications;
drop policy if exists "auth_update_volunteer"     on public.volunteer_applications;
drop policy if exists "auth_delete_volunteer"     on public.volunteer_applications;
drop policy if exists "auth_read_job"             on public.job_applications;
drop policy if exists "auth_update_job"           on public.job_applications;
drop policy if exists "auth_delete_job"           on public.job_applications;
drop policy if exists "anon_read_activity"        on public.activities;
drop policy if exists "anon_read_post"            on public.forum_posts;
drop policy if exists "anon_read_reply"           on public.forum_replies;
drop policy if exists "auth_update_activity"      on public.activities;
drop policy if exists "auth_delete_activity"      on public.activities;
drop policy if exists "auth_update_post"          on public.forum_posts;
drop policy if exists "auth_delete_post"          on public.forum_posts;
drop policy if exists "auth_update_reply"         on public.forum_replies;
drop policy if exists "auth_delete_reply"         on public.forum_replies;

-- 允许访客插入（提交信息）
create policy "anon_insert_contact"       on public.contact_messages       for insert to anon with check (true);
create policy "anon_insert_signup"        on public.activity_signups       for insert to anon with check (true);
create policy "anon_insert_activity"      on public.activities             for insert to anon with check (true);
create policy "anon_insert_post"          on public.forum_posts            for insert to anon with check (true);
create policy "anon_insert_reply"         on public.forum_replies          for insert to anon with check (true);
create policy "anon_insert_volunteer"     on public.volunteer_applications for insert to anon with check (true);
create policy "anon_insert_job"           on public.job_applications       for insert to anon with check (true);

-- 隐私表：仅已登录用户（管理员）可读取、更新状态、删除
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

-- 公开表：所有人可读取
create policy "anon_read_activity"        on public.activities             for select to anon, authenticated using (true);
create policy "anon_read_post"            on public.forum_posts            for select to anon, authenticated using (true);
create policy "anon_read_reply"           on public.forum_replies          for select to anon, authenticated using (true);

-- 管理员可管理公开内容（含全部更新/删除）
create policy "auth_update_activity"      on public.activities             for update to authenticated using (true) with check (true);
create policy "auth_delete_activity"      on public.activities             for delete to authenticated using (true);
create policy "auth_update_post"          on public.forum_posts            for update to authenticated using (true) with check (true);
create policy "auth_delete_post"          on public.forum_posts            for delete to authenticated using (true);
create policy "auth_update_reply"         on public.forum_replies          for update to authenticated using (true) with check (true);
create policy "auth_delete_reply"         on public.forum_replies          for delete to authenticated using (true);

-- ============================================================
-- 完成后请在 Supabase 控制台：
--   1. Authentication → Providers → Email 保持开启
--   2. Authentication → 关闭 "Allow new users to sign up"（禁止公众注册）
--   3. Authentication → Users → 手动 Add user 创建管理员账号
--   4. 把该账号的邮箱/密码填入 admin.html 登录即可查看后台数据
-- ============================================================
