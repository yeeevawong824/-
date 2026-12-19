// ============================================================
// 管理后台逻辑：登录鉴权 + 7 张表的查看/筛选/导出/状态管理
// 依赖：config.js / supabase.js（window.TJDB）
// ============================================================
(function () {
  const $ = id => document.getElementById(id);
  const loginView = $('login-view');
  const configView = $('config-view');
  const adminView = $('admin-view');

  let currentTable = TJDB.TABLES[0].key;
  let allData = {};        // { tableKey: [rows] }
  let toastTimer = null;

  function toast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), 2600);
  }

  function showView(which) {
    [loginView, configView, adminView].forEach(v => v.classList.add('hidden'));
    which.classList.remove('hidden');
  }

  // ---------- 启动：检查配置与登录态 ----------
  async function init() {
    if (!TJDB.isConfigured()) {
      showView(configView);
      return;
    }
    const session = await TJDB.getSession();
    if (session) {
      await enterAdmin();
    } else {
      $('config-msg').textContent = '';
      showView(loginView);
    }
  }

  async function enterAdmin() {
    const { data } = await TJDB.client.auth.getUser();
    $('admin-email-label').textContent = data?.user?.email || '';
    showView(adminView);
    await loadAllTables();
  }

  // ---------- 登录 / 退出 ----------
  $('login-form').addEventListener('submit', async function (e) {
    e.preventDefault();
    const email = $('admin-email').value.trim();
    const password = $('admin-password').value;
    $('login-error').textContent = '';
    const btn = this.querySelector('button[type=submit]');
    btn.disabled = true;
    const res = await TJDB.signIn(email, password);
    btn.disabled = false;
    if (!res.ok) {
      $('login-error').textContent = '登录失败：' + res.error;
      return;
    }
    await enterAdmin();
  });

  async function logoutAdmin() {
    await TJDB.signOut();
    showView(loginView);
  }

  // ---------- 读取所有表 ----------
  async function loadAllTables() {
    toast('正在加载数据…');
    const results = await Promise.all(TJDB.TABLES.map(t => TJDB.readTable(t.key)));
    allData = {};
    TJDB.TABLES.forEach((t, i) => {
      allData[t.key] = results[i].ok ? results[i].data : [];
      if (!results[i].ok) console.error('读取 ' + t.key + ' 失败:', results[i].error);
    });
    renderStats();
    renderTabs();
    renderTable();
    toast('数据已刷新');
  }

  function renderStats() {
    const total = Object.values(allData).reduce((n, arr) => n + arr.length, 0);
    const pending = ['contact_messages', 'activity_signups', 'volunteer_applications', 'job_applications']
      .reduce((n, k) => n + (allData[k] || []).filter(r => r.status === '待处理').length, 0);
    $('stats').innerHTML = `
      <div class="stat-card"><div class="num">${total}</div><div class="lbl">全部提交</div></div>
      <div class="stat-card"><div class="num">${pending}</div><div class="lbl">待处理事项</div></div>
      <div class="stat-card"><div class="num">${(allData.forum_posts || []).length}</div><div class="lbl">社群帖子</div></div>
      <div class="stat-card"><div class="num">${(allData.activity_signups || []).length}</div><div class="lbl">活动报名</div></div>
      <div class="stat-card"><div class="num">${(allData.volunteer_applications || []).length}</div><div class="lbl">志愿者申请</div></div>
    `;
  }

  function renderTabs() {
    $('tabs').innerHTML = TJDB.TABLES.map(t => `
      <button class="tab ${t.key === currentTable ? 'active' : ''}" onclick="switchTable('${t.key}')">
        ${t.label}<span class="badge">${(allData[t.key] || []).length}</span>
      </button>
    `).join('');
  }

  function switchTable(key) {
    currentTable = key;
    renderTabs();
    renderTable();
  }

  // ---------- 表格列定义 ----------
  const COLUMNS = {
    contact_messages: [
      { k: 'name', t: '称呼' }, { k: 'contact', t: '联系方式' },
      { k: 'message', t: '留言内容' }, { k: 'status', t: '状态' }, { k: 'created_at', t: '提交时间' }
    ],
    activity_signups: [
      { k: 'activity_title', t: '报名活动' }, { k: 'name', t: '称呼' },
      { k: 'contact', t: '联系方式' }, { k: 'status', t: '状态' }, { k: 'created_at', t: '提交时间' }
    ],
    volunteer_applications: [
      { k: 'name', t: '姓名' }, { k: 'sign_level', t: '手语水平' },
      { k: 'availability', t: '时段/意向' }, { k: 'contact', t: '联系方式' },
      { k: 'status', t: '状态' }, { k: 'created_at', t: '提交时间' }
    ],
    job_applications: [
      { k: 'job_title', t: '投递岗位' }, { k: 'name', t: '姓名' },
      { k: 'contact', t: '联系方式' }, { k: 'status', t: '状态' }, { k: 'created_at', t: '提交时间' }
    ],
    activities: [
      { k: 'title', t: '活动名称' }, { k: 'activity_time', t: '时间' },
      { k: 'location', t: '地点' }, { k: 'summary', t: '简介' }, { k: 'created_at', t: '发布时间' }
    ],
    forum_posts: [
      { k: 'topic', t: '话题' }, { k: 'title', t: '标题' },
      { k: 'author', t: '发帖人' }, { k: 'content', t: '正文' }, { k: 'created_at', t: '发布时间' }
    ],
    forum_replies: [
      { k: 'post_id', t: '帖子ID' }, { k: 'floor', t: '楼层' },
      { k: 'author', t: '回复人' }, { k: 'content', t: '内容' }, { k: 'created_at', t: '回复时间' }
    ]
  };

  function getFilteredRows() {
    let rows = (allData[currentTable] || []).slice();
    const status = $('status-filter').value;
    const kw = $('search-input').value.trim().toLowerCase();
    if (status !== '全部') rows = rows.filter(r => r.status === status);
    if (kw) rows = rows.filter(r => Object.values(r).some(v => v != null && String(v).toLowerCase().includes(kw)));
    return rows;
  }

  function renderTable() {
    const cols = COLUMNS[currentTable] || [];
    const hasStatus = cols.some(c => c.k === 'status');
    $('table-head').innerHTML = '<tr>' + cols.map(c => `<th>${c.t}</th>`).join('') + '<th>操作</th></tr>';
    const rows = getFilteredRows();
    if (rows.length === 0) {
      $('table-body').innerHTML = '';
      $('empty-tip').classList.remove('hidden');
      return;
    }
    $('empty-tip').classList.add('hidden');
    $('table-body').innerHTML = rows.map(r => {
      const cells = cols.map(c => {
        if (c.k === 'status') {
          const s = r.status || '';
          const cls = s === '待处理' ? 'wait' : 'ok';
          return `<td><span class="status-pill ${cls}">${s}</span></td>`;
        }
        if (c.k === 'created_at') {
          return `<td><div class="cell-sub">${formatTime(r.created_at)}</div></td>`;
        }
        const val = r[c.k] == null ? '' : String(r[c.k]);
        return `<td><div class="cell-main">${escapeHtml(val.slice(0, 60))}</div>${val.length > 60 ? `<div class="cell-sub">${escapeHtml(val.slice(60, 160))}</div>` : ''}</td>`;
      }).join('');
      let actions = '';
      if (hasStatus) {
        const next = r.status === '待处理' ? '已处理' : '待处理';
        actions += `<button class="btn-mini ${r.status === '待处理' ? 'done' : 'todo'}" onclick="changeStatus(${r.id}, '${next}')">标记${next}</button>`;
      }
      actions += `<button class="btn-mini del" onclick="removeRow(${r.id})">删除</button>`;
      return `<tr>${cells}<td><div class="row-actions">${actions}</div></td></tr>`;
    }).join('');
  }

  function formatTime(iso) {
    if (!iso) return '';
    const d = new Date(iso);
    return isNaN(d.getTime()) ? '' : d.toLocaleString('zh-CN', { hour12: false });
  }

  function escapeHtml(s) {
    return s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  // ---------- 状态修改 / 删除 ----------
  async function changeStatus(id, status) {
    if (!confirm('确定将该记录标记为「' + status + '」？')) return;
    const res = await TJDB.updateStatus(currentTable, id, status);
    if (!res.ok) { toast('操作失败：' + res.error); return; }
    toast('状态已更新');
    await loadAllTables();
  }

  async function removeRow(id) {
    if (!confirm('确定删除这条记录？此操作不可恢复。')) return;
    const res = await TJDB.deleteRow(currentTable, id);
    if (!res.ok) { toast('删除失败：' + res.error); return; }
    toast('已删除');
    await loadAllTables();
  }

  // ---------- CSV 导出 ----------
  function exportCSV() {
    const cols = COLUMNS[currentTable] || [];
    const rows = getFilteredRows();
    const label = TJDB.TABLES.find(t => t.key === currentTable)?.label || currentTable;
    const esc = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
    const header = cols.map(c => esc(c.t)).join(',');
    const body = rows.map(r => cols.map(c => esc(c.k === 'created_at' ? formatTime(r[c.k]) : r[c.k])).join(',')).join('\n');
    const blob = new Blob(['\ufeff' + header + '\n' + body], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${label}_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
    toast('已导出 ' + rows.length + ' 条记录');
  }

  // 暴露给 onclick 使用的全局函数
  window.switchTable = switchTable;
  window.loadAllTables = loadAllTables;
  window.logoutAdmin = logoutAdmin;
  window.changeStatus = changeStatus;
  window.removeRow = removeRow;
  window.exportCSV = exportCSV;

  init();
})();
