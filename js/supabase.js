// ============================================================
// 数据访问层：封装 Supabase 客户端，供前台提交与后台管理调用
// 依赖：config.js（window.APP_CONFIG）、supabase-js@2 CDN（window.supabase）
// ============================================================
window.TJDB = (function () {
  const cfg = window.APP_CONFIG || {};
  const url = cfg.SUPABASE_URL || '';
  const key = cfg.SUPABASE_ANON_KEY || '';
  const configured =
    url && key &&
    !url.includes('YOUR_PROJECT') &&
    !key.includes('YOUR_ANON');

  let client = null;
  if (configured && window.supabase && window.supabase.createClient) {
    client = window.supabase.createClient(url, key);
  } else {
    console.warn('[听见彼此] 数据库未配置或 SDK 未加载，当前为「演示模式」：表单可操作但数据不会持久化。请在 js/config.js 填入 Supabase 凭证。');
  }

  function isConfigured() { return configured && !!client; }

  function errMsg(error) {
    if (!error) return '未知错误';
    return error.message || String(error);
  }

  // ---------- 通用写入 ----------
  // 重要：隐私表（留言/报名/志愿者/求职）没有 anon 的 SELECT 策略，
  // 若用 .select() 触发 INSERT...RETURNING，会因读不回行被 RLS 拒绝并回滚整条写入。
  // 因此默认纯 insert；仅公开表（有读策略）在需要拿回 id 时传 needId=true，且只取 id 列，
  // 避免 forum_posts 的列级权限（owner_token 不可读）导致全列 select 失败。
  async function insertRow(table, payload, needId) {
    if (!isConfigured()) return { ok: false, error: '数据库未配置' };
    let query = client.from(table).insert(payload);
    if (needId) query = query.select('id');
    const { data, error } = await query;
    if (error) {
      console.error('[TJDB] insert ' + table + ' failed:', error);
      return { ok: false, error: errMsg(error) };
    }
    return { ok: true, data: data || [] };
  }

  // ---------- 前台提交（7 处） ----------
  function submitContact(name, contact, message) {
    return insertRow('contact_messages', { name, contact, message });
  }
  function submitSignup(activityTitle, name, contact) {
    return insertRow('activity_signups', { activity_title: activityTitle, name, contact });
  }
  function submitActivity(title, time, location, summary) {
    return insertRow('activities', { title, activity_time: time, location, summary }, true);
  }
  function submitPost(topic, author, avatar, title, content, imageUrls, ownerToken) {
    return insertRow('forum_posts', {
      topic, author, avatar, title, content,
      image_urls: imageUrls || [],
      owner_token: ownerToken || null
    }, true);
  }

  // ---------- 帖子配图：上传到 Storage，返回公开 URL ----------
  async function uploadPostImage(file, ownerToken) {
    if (!isConfigured()) return { ok: false, error: '数据库未配置' };
    const ext = (file.name.split('.').pop() || 'jpg').replace(/[^a-zA-Z0-9]/g, '').slice(0, 8) || 'jpg';
    const unique = Date.now() + '-' + Math.random().toString(36).slice(2, 8);
    const path = `posts/${ownerToken}/${unique}.${ext}`;
    const { error } = await client.storage
      .from('post-images')
      .upload(path, file, { cacheControl: '3600', upsert: false });
    if (error) {
      console.error('[TJDB] upload image failed:', error);
      return { ok: false, error: errMsg(error) };
    }
    const { data } = client.storage.from('post-images').getPublicUrl(path);
    return { ok: true, url: data.publicUrl, path };
  }

  // ---------- 作者删帖：凭 owner_token 校验，服务端同时清理图片 ----------
  async function deletePost(postId, ownerToken) {
    if (!isConfigured()) return { ok: false, error: '数据库未配置' };
    const { data, error } = await client.rpc('delete_post_secure', {
      p_post_id: postId,
      p_owner_token: ownerToken
    });
    if (error) {
      console.error('[TJDB] delete post failed:', error);
      return { ok: false, error: errMsg(error) };
    }
    return data === true
      ? { ok: true }
      : { ok: false, error: '只有发帖人本人可以删除这条帖子' };
  }
  function submitReply(postId, floor, author, content, quote) {
    // 纯前端演示帖（id 为时间戳，非数据库真实 id）不做持久化
    if (typeof postId !== 'number' || postId < 1000000000000) {
      return insertRow('forum_replies', { post_id: postId, floor, author, content, quote });
    }
    return Promise.resolve({ ok: false, error: '演示帖不支持云端回复' });
  }
  function submitVolunteer(name, signLevel, availability, contact) {
    return insertRow('volunteer_applications', { name, sign_level: signLevel, availability, contact });
  }
  function submitJob(jobTitle, name, contact) {
    return insertRow('job_applications', { job_title: jobTitle, name, contact });
  }

  // ---------- 公开内容读取（活动广场 / 社群交流） ----------
  async function loadPublicData() {
    if (!isConfigured()) return { ok: false, activities: [], posts: [], replies: [] };
    const [a, p, r] = await Promise.all([
      client.from('activities').select('*').order('created_at', { ascending: false }),
      client.from('forum_posts').select('id,topic,author,avatar,title,content,image_urls,created_at').order('created_at', { ascending: false }),
      client.from('forum_replies').select('*').order('created_at', { ascending: true })
    ]);
    if (a.error || p.error || r.error) {
      console.error('[TJDB] loadPublicData failed:', a.error || p.error || r.error);
      return { ok: false, activities: [], posts: [], replies: [] };
    }
    return { ok: true, activities: a.data || [], posts: p.data || [], replies: r.data || [] };
  }

  // ---------- 后台管理：登录鉴权 ----------
  async function signIn(email, password) {
    if (!isConfigured()) return { ok: false, error: '数据库未配置' };
    const { data, error } = await client.auth.signInWithPassword({ email, password });
    if (error) return { ok: false, error: errMsg(error) };
    return { ok: true, user: data.user };
  }
  async function signOut() {
    if (!isConfigured()) return;
    await client.auth.signOut();
  }
  async function getSession() {
    if (!isConfigured()) return null;
    const { data } = await client.auth.getSession();
    return data.session || null;
  }

  // ---------- 后台管理：读取所有表 ----------
  const TABLES = [
    { key: 'contact_messages', label: '联系留言' },
    { key: 'activity_signups', label: '活动报名' },
    { key: 'volunteer_applications', label: '志愿者报名' },
    { key: 'job_applications', label: '求职投递' },
    { key: 'activities', label: '用户发布活动' },
    { key: 'forum_posts', label: '社群帖子' },
    { key: 'forum_replies', label: '帖子回复' }
  ];

  async function readTable(table) {
    if (!isConfigured()) return { ok: false, error: '数据库未配置', data: [] };
    const { data, error } = await client.from(table).select('*').order('created_at', { ascending: false });
    if (error) return { ok: false, error: errMsg(error), data: [] };
    return { ok: true, data: data || [] };
  }

  async function updateStatus(table, id, status) {
    if (!isConfigured()) return { ok: false, error: '数据库未配置' };
    const { error } = await client.from(table).update({ status }).eq('id', id);
    if (error) return { ok: false, error: errMsg(error) };
    return { ok: true };
  }

  async function deleteRow(table, id) {
    if (!isConfigured()) return { ok: false, error: '数据库未配置' };
    const { error } = await client.from(table).delete().eq('id', id);
    if (error) return { ok: false, error: errMsg(error) };
    return { ok: true };
  }

  return {
    isConfigured, client, TABLES,
    submitContact, submitSignup, submitActivity, submitPost, submitReply, submitVolunteer, submitJob,
    uploadPostImage, deletePost,
    loadPublicData,
    signIn, signOut, getSession,
    readTable, updateStatus, deleteRow
  };
})();
