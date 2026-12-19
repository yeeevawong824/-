-- ============================================================
-- 增量脚本：帖子配图 + 作者自助删帖
-- 使用方法：Supabase 控制台 → SQL Editor → New query → 粘贴全部 → Run
-- 前提：已执行过 schema.sql 和 fix_permissions.sql
-- 重要：若日后重新执行 fix_permissions.sql，请再跑一次本脚本
--       （用于恢复 forum_posts 的列级读取权限，防止删帖凭证外泄）
-- ============================================================

-- ---------- 1. 帖子表加字段 ----------
alter table public.forum_posts
  add column if not exists image_urls text[] not null default '{}',
  add column if not exists owner_token text;

create index if not exists idx_forum_posts_owner_token on public.forum_posts(owner_token);

-- ---------- 2. 列级权限：owner_token 是删帖凭证，绝不能让访客读到 ----------
-- 撤销表级 select 后只授予指定列，PostgREST 的 select=* 会自动排除 owner_token
revoke select on public.forum_posts from anon, authenticated;
grant select (id, topic, author, avatar, title, content, image_urls, status, created_at)
  on public.forum_posts to anon, authenticated;
grant insert (topic, author, avatar, title, content, image_urls, owner_token)
  on public.forum_posts to anon, authenticated;

-- ---------- 3. 图片存储桶（公开读，匿名可上传） ----------
insert into storage.buckets (id, name, public)
values ('post-images', 'post-images', true)
on conflict (id) do update set public = true;

drop policy if exists "anon_upload_post_images" on storage.objects;
create policy "anon_upload_post_images" on storage.objects
  for insert to anon
  with check (bucket_id = 'post-images' and name like 'posts/%');

grant insert, delete on storage.objects to anon, authenticated;

-- ---------- 4. 安全删帖函数：凭 token 校验，顺带删除该帖图片 ----------
create or replace function public.delete_post_secure(p_post_id bigint, p_owner_token text)
returns boolean
language plpgsql
security definer
set search_path = public, storage
as $$
declare
  v_deleted boolean := false;
begin
  if p_owner_token is null or length(p_owner_token) < 8 then
    return false;
  end if;

  delete from public.forum_posts
  where id = p_post_id and owner_token = p_owner_token
  returning true into v_deleted;

  if coalesce(v_deleted, false) then
    delete from storage.objects
    where bucket_id = 'post-images'
      and name like 'posts/' || p_owner_token || '/%';
    return true;
  end if;

  return false;
end;
$$;

revoke all on function public.delete_post_secure(bigint, text) from public;
grant execute on function public.delete_post_secure(bigint, text) to anon, authenticated;

-- ---------- 5. 验证（可选，手动取消注释运行） ----------
-- select column_name from information_schema.columns
--   where table_name = 'forum_posts' and column_name in ('image_urls','owner_token');
-- select id, name, public from storage.buckets where id = 'post-images';
