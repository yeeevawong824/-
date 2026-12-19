-- ============================================================
-- 一键修复脚本（唯一需要运行的脚本，可重复执行，幂等）
-- 听见彼此 · 小耳的无声日记
-- 用法：Supabase → SQL Editor → 清空编辑器 → 粘贴本文件全部 → Run
-- 作用：重建全部表、授权、RLS 策略、配图仓库、删帖函数，并收紧删帖凭证
-- 症状：表单提交报 42501 / "new row violates row-level security policy" / 用户发不了
-- ============================================================

-- ---------- 0. 建表（已存在则跳过） ----------
create table if not exists public.contact_messages (
  id bigint generated always as identity primary key,
  name text not null, contact text not null, message text not null,
  status text not null default '待处理', created_at timestamptz not null default now()
);
create table if not exists public.activity_signups (
  id bigint generated always as identity primary key,
  activity_title text not null, name text not null, contact text not null,
  status text not null default '待处理', created_at timestamptz not null default now()
);
create table if not exists public.activities (
  id bigint generated always as identity primary key,
  title text not null, activity_time text not null, location text not null,
  summary text not null, tag text not null default '社区发布 · 欢迎报名',
  status text not null default '正常', created_at timestamptz not null default now()
);
create table if not exists public.forum_posts (
  id bigint generated always as identity primary key,
  topic text not null, author text not null, avatar text not null default '我',
  title text not null, content text not null,
  image_urls text[] not null default '{}', owner_token text,
  status text not null default '正常', created_at timestamptz not null default now()
);
create table if not exists public.forum_replies (
  id bigint generated always as identity primary key,
  post_id bigint not null, floor integer not null, author text not null,
  content text not null, quote text, status text not null default '正常',
  created_at timestamptz not null default now(),
  constraint fk_forum_replies_post foreign key (post_id)
    references public.forum_posts(id) on delete cascade
);
create table if not exists public.volunteer_applications (
  id bigint generated always as identity primary key,
  name text not null, sign_level text not null, availability text not null,
  contact text not null, status text not null default '待处理',
  created_at timestamptz not null default now()
);
create table if not exists public.job_applications (
  id bigint generated always as identity primary key,
  job_title text not null, name text not null, contact text not null,
  status text not null default '待处理', created_at timestamptz not null default now()
);

-- 增量字段（老库兼容）
alter table public.forum_posts
  add column if not exists image_urls text[] not null default '{}',
  add column if not exists owner_token text;
create index if not exists idx_forum_posts_owner_token on public.forum_posts(owner_token);

-- ---------- 1. 基础授权（表级，保证 INSERT 能到达 RLS 检查） ----------
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to anon, authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;
grant execute on all functions in schema public to anon, authenticated;
alter default privileges in schema public grant select, insert, update, delete on tables to anon, authenticated;
alter default privileges in schema public grant usage, select on sequences to anon, authenticated;

-- ---------- 2. 启用 RLS ----------
alter table public.contact_messages       enable row level security;
alter table public.activity_signups       enable row level security;
alter table public.activities             enable row level security;
alter table public.forum_posts            enable row level security;
alter table public.forum_replies          enable row level security;
alter table public.volunteer_applications enable row level security;
alter table public.job_applications       enable row level security;

-- ---------- 3. 先删除全部旧策略（保证幂等、清除残缺状态） ----------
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

-- ---------- 4. 重建策略：访客可新增（这一步修复「用户发不了」） ----------
create policy "anon_insert_contact"       on public.contact_messages       for insert to anon with check (true);
create policy "anon_insert_signup"        on public.activity_signups       for insert to anon with check (true);
create policy "anon_insert_activity"      on public.activities             for insert to anon with check (true);
create policy "anon_insert_post"          on public.forum_posts            for insert to anon with check (true);
create policy "anon_insert_reply"         on public.forum_replies          for insert to anon with check (true);
create policy "anon_insert_volunteer"     on public.volunteer_applications for insert to anon with check (true);
create policy "anon_insert_job"           on public.job_applications       for insert to anon with check (true);

-- 隐私表：仅管理员（authenticated）可读 / 改状态 / 删除
create policy "auth_read_contact"         on public.contact_messages       for select to authenticated using (true);
create policy "auth_update_contact"       on public.contact_messages       for update to authenticated using (true) with check (true);
create policy "auth_delete_contact"       on public.contact_messages       for delete to authenticated using (true);
create policy "auth_read_signup"          on public.activity_signups       for select to authenticated using (true);
create policy "auth_update_signup"        on public.activity_signups       for update to authenticated using (true) with check (true);
create policy "auth_delete_signup"        on public.activity_signups       for delete to authenticated using (true);
create policy "auth_read_volunteer"      on public.volunteer_applications for select to authenticated using (true);
create policy "auth_update_volunteer"     on public.volunteer_applications for update to authenticated using (true) with check (true);
create policy "auth_delete_volunteer"     on public.volunteer_applications for delete to authenticated using (true);
create policy "auth_read_job"             on public.job_applications       for select to authenticated using (true);
create policy "auth_update_job"           on public.job_applications       for update to authenticated using (true) with check (true);
create policy "auth_delete_job"           on public.job_applications       for delete to authenticated using (true);

-- 公开表：所有人可读，管理员可管理
create policy "anon_read_activity"        on public.activities             for select to anon, authenticated using (true);
create policy "anon_read_post"            on public.forum_posts            for select to anon, authenticated using (true);
create policy "anon_read_reply"           on public.forum_replies          for select to anon, authenticated using (true);
create policy "auth_update_activity"      on public.activities             for update to authenticated using (true) with check (true);
create policy "auth_delete_activity"      on public.activities             for delete to authenticated using (true);
create policy "auth_update_post"          on public.forum_posts            for update to authenticated using (true) with check (true);
create policy "auth_delete_post"          on public.forum_posts            for delete to authenticated using (true);
create policy "auth_update_reply"         on public.forum_replies          for update to authenticated using (true) with check (true);
create policy "auth_delete_reply"         on public.forum_replies          for delete to authenticated using (true);

-- ---------- 5. 图片仓库（公开读、匿名上传） ----------
insert into storage.buckets (id, name, public)
values ('post-images', 'post-images', true)
on conflict (id) do update set public = true;
drop policy if exists "anon_upload_post_images" on storage.objects;
create policy "anon_upload_post_images" on storage.objects
  for insert to anon with check (bucket_id = 'post-images' and name like 'posts/%');
grant insert, delete on storage.objects to anon, authenticated;

-- ---------- 6. 安全删帖函数（凭票据校验，顺带删图） ----------
create or replace function public.delete_post_secure(p_post_id bigint, p_owner_token text)
returns boolean language plpgsql security definer
set search_path = public, storage
as $$
declare v_deleted boolean := false;
begin
  if p_owner_token is null or length(p_owner_token) < 8 then return false; end if;
  delete from public.forum_posts
    where id = p_post_id and owner_token = p_owner_token
    returning true into v_deleted;
  if coalesce(v_deleted, false) then
    delete from storage.objects
      where bucket_id = 'post-images' and name like 'posts/' || p_owner_token || '/%';
    return true;
  end if;
  return false;
end;
$$;
revoke all on function public.delete_post_secure(bigint, text) from public;
grant execute on function public.delete_post_secure(bigint, text) to anon, authenticated;

-- ---------- 7. 收紧删帖凭证：owner_token 绝不能让访客读到 ----------
-- 必须放在最后，避免被上面的表级 GRANT 重新放开
revoke select on public.forum_posts from anon, authenticated;
grant select (id, topic, author, avatar, title, content, image_urls, status, created_at)
  on public.forum_posts to anon, authenticated;
grant insert (topic, author, avatar, title, content, image_urls, owner_token)
  on public.forum_posts to anon, authenticated;

-- ============================================================
-- 完成。现在前台所有表单（留言/报名/发活动/发帖/回帖/志愿者/求职）
-- 都能写入，配图与自助删帖也可用。本脚本可反复运行，不会报错。
-- ============================================================
