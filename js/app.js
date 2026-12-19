    // ==================== 全局状态变量 ====================
    let currentSignCategory = '全部';
    let currentBannerIndex = 0;
    let bannerTimer = null;
    let currentForumTopic = '全部';
    let currentInfoCat = 'policy';
    let currentRehabCity = '全部';

    // 数据库活动的 id 从 1 开始，会与内置活动 id=1 冲突，统一加偏移量区分
    const DB_ACTIVITY_ID_OFFSET = 1000000;

    // ==================== 匿名身份：xxx的小耳 ====================
    const XIAOER_WORDS = [
      '温柔', '慢热', '爱发呆', '橘子汽水', '今天也想说话', '糯米团', '烤红薯',
      '第一次来', '胆小', '倔强', '好奇', '爱笑', '路痴', '贪睡', '细心',
      '怕生', '话少', '心软', '乐观', '佛系', '认真', '迷糊', '想家', '熬夜',
      '晒太阳', '听歌', '养猫', '迟到', '数星星', '写在日记里'
    ];
    const XIAOER_AVATAR_COLORS = [
      'bg-peach-300 text-cocoa-900',
      'bg-amber-200 text-cocoa-900',
      'bg-orange-200 text-cocoa-900',
      'bg-rose-200 text-cocoa-900'
    ];
    const IDENTITY_STORAGE_KEY = 'tj_xiaoer_identity';

    function generateNewIdentity() {
      const word = XIAOER_WORDS[Math.floor(Math.random() * XIAOER_WORDS.length)];
      const num = 1000 + Math.floor(Math.random() * 9000);
      const identity = {
        name: `${word}的小耳 #${num}`,
        avatar: word.charAt(0),
        color: XIAOER_AVATAR_COLORS[Math.floor(Math.random() * XIAOER_AVATAR_COLORS.length)]
      };
      try { localStorage.setItem(IDENTITY_STORAGE_KEY, JSON.stringify(identity)); } catch (e) {}
      return identity;
    }

    function getMyIdentity() {
      try {
        const raw = localStorage.getItem(IDENTITY_STORAGE_KEY);
        if (raw) {
          const obj = JSON.parse(raw);
          if (obj && obj.name) return obj;
        }
      } catch (e) {}
      return generateNewIdentity();
    }

    function rerollIdentity() {
      const next = generateNewIdentity();
      showToast(`你的新身份是「${next.name}」，之后的帖子会用这个身份`, 'success');
    }

    function avatarColorClass(seed) {
      let h = 0;
      for (const ch of String(seed || '')) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
      return XIAOER_AVATAR_COLORS[h % XIAOER_AVATAR_COLORS.length];
    }

    // 删帖凭证：每个浏览器一把随机私钥，随帖子存库；只在本地保存，不对外暴露
    const OWNER_TOKEN_KEY = 'tj_owner_token';
    const MY_POSTS_KEY = 'tj_my_posts';
    function getOwnerToken() {
      let token = null;
      try { token = localStorage.getItem(OWNER_TOKEN_KEY); } catch (e) {}
      if (!token) {
        token = 'own-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 12);
        try { localStorage.setItem(OWNER_TOKEN_KEY, token); } catch (e) {}
      }
      return token;
    }
    function getMyPostIds() {
      try { return JSON.parse(localStorage.getItem(MY_POSTS_KEY) || '[]'); } catch (e) { return []; }
    }
    function rememberMyPost(id) {
      const ids = getMyPostIds();
      if (!ids.includes(id)) {
        ids.push(id);
        try { localStorage.setItem(MY_POSTS_KEY, JSON.stringify(ids)); } catch (e) {}
      }
    }
    function forgetMyPost(id) {
      const ids = getMyPostIds().filter(x => x !== id);
      try { localStorage.setItem(MY_POSTS_KEY, JSON.stringify(ids)); } catch (e) {}
    }
    function isMyPost(id) { return getMyPostIds().includes(id); }

    let isRecognizing = false;
    let recognition = null;
    let signCameraStream = null;
    let signCameraFacingMode = 'user';
    let isRecognizingSignFrame = false;

    // ==================== 初始化与导航控制 ====================
    window.onload = function () {
      renderCategoryButtons();
      renderSignContent();
      renderBannerSlide();
      startBannerAutoPlay();
      renderActivityCards();
      renderForumPosts();
      renderInfoContent('policy');
      loadPublicDataFromCloud();
    };

    // 从 Supabase 拉取公开内容（活动广场 / 社群交流），合并进本地数组后重渲染
    async function loadPublicDataFromCloud() {
      if (!TJDB.isConfigured()) return;
      const data = await TJDB.loadPublicData();
      if (!data.ok) return;

      // 用户发布的活动：数据库记录 -> 页面活动结构（加偏移量避免与内置活动 id=1 冲突）
      data.activities.forEach(row => {
        const uiId = DB_ACTIVITY_ID_OFFSET + row.id;
        if (ACTIVITIES.some(a => a.id === uiId)) return;
        ACTIVITIES.unshift({
          id: uiId,
          title: row.title,
          tag: row.tag || '社区发布 · 欢迎报名',
          time: row.activity_time,
          location: row.location,
          gradient: 'from-rose-500 via-peach-500 to-amber-400',
          summary: row.summary,
          purpose: row.summary
        });
      });

      // 必须先建帖子再挂回复，否则数据库帖子的回复会因为找不到帖子被丢弃
      data.posts.forEach(row => {
        if (FORUM_POSTS.some(p => p.id === row.id)) return;
        FORUM_POSTS.unshift({
          id: row.id,
          topic: row.topic,
          author: row.author,
          avatar: row.avatar || '我',
          time: formatDbTime(row.created_at),
          title: row.title,
          content: row.content,
          image_urls: row.image_urls || [],
          replies: []
        });
      });
      data.replies.forEach(r => {
        const post = FORUM_POSTS.find(p => p.id === r.post_id);
        if (!post) return;
        post.replies.push({
          floor: r.floor,
          author: r.author,
          time: formatDbTime(r.created_at),
          text: r.content,
          quote: r.quote || null
        });
      });

      currentBannerIndex = 0;
      renderBannerSlide();
      renderActivityCards();
      renderForumPosts();
    }

    function formatDbTime(iso) {
      if (!iso) return '';
      const d = new Date(iso);
      if (isNaN(d.getTime())) return '';
      const diff = (Date.now() - d.getTime()) / 1000;
      if (diff < 60) return '刚刚';
      if (diff < 3600) return Math.floor(diff / 60) + ' 分钟前';
      if (diff < 86400) return Math.floor(diff / 3600) + ' 小时前';
      return `${d.getMonth() + 1}月${d.getDate()}日`;
    }

    function showToast(msg, type = 'info') {
      const container = document.getElementById('toast-container');
      const toast = document.createElement('div');
      const bgClass = type === 'success' ? 'bg-emerald-600 text-white' : 'bg-cocoa-900 text-white';
      toast.className = `${bgClass} px-4 py-3 rounded-2xl shadow-lg text-sm font-bold flex items-center gap-2.5 transform transition-all duration-300 translate-y-2 opacity-0`;
      toast.innerHTML = `<i class="fa-solid ${type === 'success' ? 'fa-circle-check' : 'fa-circle-info'} text-peach-300"></i><span>${msg}</span>`;
      container.appendChild(toast);
      requestAnimationFrame(() => {
        toast.classList.remove('translate-y-2', 'opacity-0');
      });
      setTimeout(() => {
        toast.classList.add('opacity-0', 'translate-y-2');
        setTimeout(() => toast.remove(), 300);
      }, 3000);
    }

    function navigateTo(target, param = null) {
      if (target !== 'service-ai' && signCameraStream) {
        stopSignCamera();
      }
      document.querySelectorAll('.view-section').forEach(el => el.classList.add('hidden'));

      if (target === 'home') {
        document.getElementById('view-home').classList.remove('hidden');
      } else if (target === 'sign-dict') {
        document.getElementById('view-sign').classList.remove('hidden');
        if (param) {
          selectSignCategory(param);
        }
      } else if (target === 'community-square' || target === 'community-forum') {
        document.getElementById('view-community').classList.remove('hidden');
        switchCommunitySubTab(target === 'community-square' ? 'square' : 'forum');
      } else if (target === 'service-ai' || target === 'service-connect' || target === 'service-info') {
        document.getElementById('view-service').classList.remove('hidden');
        const sub = target.replace('service-', '');
        switchServiceSubTab(sub);
      } else if (target === 'about') {
        document.getElementById('view-about').classList.remove('hidden');
        if (param) {
          setTimeout(() => {
            const el = document.getElementById(`about-${param}`);
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 80);
        }
      }

      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function toggleMobileMenu() {
      document.getElementById('mobile-menu').classList.toggle('hidden');
    }

    function toggleLargeText() {
      const html = document.documentElement;
      html.classList.toggle('large-text');
      const active = html.classList.contains('large-text');
      document.getElementById('btn-large-text').classList.toggle('ring-2', active);
      document.getElementById('btn-large-text').classList.toggle('ring-peach-600', active);
      showToast(active ? '已开启大字号无障碍模式' : '已恢复标准字号');
    }

    // ==================== 2. 手语词典逻辑（分步手势动作插图） ====================
    function renderCategoryButtons() {
      const container = document.getElementById('sign-category-filters');
      container.innerHTML = SIGN_CATEGORIES.map(cat => {
        const active = cat === currentSignCategory;
        return `<button onclick="selectSignCategory('${cat}')" class="px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold transition ${
          active ? 'bg-peach-500 text-white shadow-sm' : 'bg-peach-50 text-cocoa-800 hover:bg-peach-100'
        }">${cat}</button>`;
      }).join('');
    }

    function selectSignCategory(cat) {
      currentSignCategory = cat;
      renderCategoryButtons();
      renderSignContent();
    }

    function getFilteredWords() {
      const keyword = (document.getElementById('sign-search-input')?.value || '').trim();
      return SIGN_WORDS.filter(item => {
        const matchCat = currentSignCategory === '全部' || item.category === currentSignCategory;
        const matchKw = !keyword || item.word.includes(keyword) || item.aiDesc.includes(keyword) || item.category.includes(keyword);
        return matchCat && matchKw;
      });
    }

    function renderSignContent() {
      const words = getFilteredWords();
      const grid = document.getElementById('dict-cards-grid');
      if (words.length === 0) {
        grid.innerHTML = `<div class="col-span-full text-center py-12 bg-white rounded-3xl border border-peach-200 text-cocoa-700">未找到匹配的词语，试试切换分类或清空搜索词吧~</div>`;
        return;
      }

      grid.innerHTML = words.map(item => `
        <div class="bg-white rounded-3xl border border-peach-200 p-5 shadow-sm hover:shadow-warm transition flex flex-col justify-between space-y-4">
          <div class="space-y-3">
            <div class="flex items-center justify-between">
              <span class="px-2.5 py-1 rounded-full bg-peach-100 text-peach-700 text-xs font-bold">${item.category}</span>
              <button onclick="speakTextOutLoud('${item.word.split('（')[0]}'); showToast('正在朗读：${item.word.split('（')[0]}')" class="text-xs font-bold text-peach-600 hover:text-peach-700 flex items-center gap-1" title="语音朗读该词">
                <i class="fa-solid fa-volume-high"></i><span>朗读</span>
              </button>
            </div>

            <h3 class="text-xl font-black text-cocoa-900">${item.word}</h3>

            <!-- 卡片内直接展示每一步的手势动作分步插图 -->
            <div class="grid grid-cols-3 gap-2 pt-1">
              ${item.stepIllustrations.map(st => `
                <div onclick="openWordDetailModal(${item.id})" class="cursor-pointer rounded-xl bg-peach-50/70 border border-peach-200/80 p-1.5 text-center hover:border-peach-400 transition">
                  <div class="text-[10px] font-black text-peach-700 mb-0.5">${st.step} · ${st.title}</div>
                  ${st.svg}
                </div>
              `).join('')}
            </div>

            <p class="text-xs text-cocoa-700 leading-relaxed">${item.aiDesc}</p>
          </div>

          <div class="pt-2 border-t border-peach-100">
            <button onclick="openWordDetailModal(${item.id})" class="w-full py-2.5 px-3 rounded-xl bg-peach-50 hover:bg-peach-100 text-peach-700 font-bold text-xs border border-peach-200 transition flex items-center justify-center gap-1.5">
              <i class="fa-solid fa-magnifying-glass-plus"></i><span>放大查看分步动作插图与要领</span>
            </button>
          </div>
        </div>
      `).join('');
    }

    function openWordByTitle(title) {
      const found = SIGN_WORDS.find(w => w.word.includes(title) || title.includes(w.word));
      navigateTo('sign-dict', '全部');
      if (found) openWordDetailModal(found.id);
    }

    function openWordDetailModal(id) {
      const item = SIGN_WORDS.find(w => w.id === id);
      if (!item) return;
      openModal(`
        <div class="space-y-5">
          <div class="flex items-center justify-between pr-8">
            <div class="flex items-center gap-2">
              <span class="px-3 py-1 rounded-full bg-peach-100 text-peach-700 text-xs font-bold">${item.category}</span>
              <span class="text-xs text-cocoa-700">分步手势动作插图详解</span>
            </div>
            <button onclick="speakTextOutLoud('${item.word.split('（')[0]}')" class="px-3 py-1.5 rounded-xl bg-peach-50 text-peach-700 text-xs font-bold border border-peach-200">
              <i class="fa-solid fa-volume-high mr-1"></i>语音朗读
            </button>
          </div>

          <h2 class="text-2xl sm:text-3xl font-black text-cocoa-900">${item.word}</h2>
          <p class="text-sm text-cocoa-700">${item.aiDesc}</p>

          <!-- 大尺寸分步插图拆解卡片 -->
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
            ${item.stepIllustrations.map(st => `
              <div class="rounded-2xl bg-peach-50 border border-peach-200 p-4 flex flex-col justify-between space-y-2.5">
                <div class="flex items-center justify-between">
                  <span class="px-2.5 py-0.5 rounded-full bg-peach-500 text-white text-xs font-black">${st.step}</span>
                  <span class="text-xs font-bold text-cocoa-900">${st.title}</span>
                </div>
                <div class="bg-white rounded-xl p-2 border border-peach-200/70">
                  ${st.svg}
                </div>
                <p class="text-xs text-cocoa-800 leading-relaxed">${st.desc}</p>
              </div>
            `).join('')}
          </div>

          <div class="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs sm:text-sm text-amber-900">
            <i class="fa-solid fa-lightbulb mr-1.5"></i><strong>动作要点提示：</strong>${item.tips}
          </div>

          <div class="flex justify-end pt-1">
            <button onclick="closeModal()" class="px-6 py-2.5 rounded-xl bg-peach-500 hover:bg-peach-600 text-white font-bold text-sm">我学会了</button>
          </div>
        </div>
      `);
    }

    // ==================== 3. 社群文化逻辑（活动广场《小耳的无声驿站》+ 发布活动 + 无预设帖子发帖） ====================
    function switchCommunitySubTab(tab) {
      const sq = document.getElementById('subview-comm-square');
      const fm = document.getElementById('subview-comm-forum');
      const btnSq = document.getElementById('tab-comm-square');
      const btnFm = document.getElementById('tab-comm-forum');

      if (tab === 'square') {
        sq.classList.remove('hidden');
        fm.classList.add('hidden');
        btnSq.className = 'px-5 py-2.5 rounded-xl font-bold text-sm transition bg-peach-500 text-white shadow-sm';
        btnFm.className = 'px-5 py-2.5 rounded-xl font-bold text-sm transition text-cocoa-800 hover:text-cocoa-900';
      } else {
        sq.classList.add('hidden');
        fm.classList.remove('hidden');
        btnFm.className = 'px-5 py-2.5 rounded-xl font-bold text-sm transition bg-peach-500 text-white shadow-sm';
        btnSq.className = 'px-5 py-2.5 rounded-xl font-bold text-sm transition text-cocoa-800 hover:text-cocoa-900';
      }
    }

    function renderBannerSlide() {
      const act = ACTIVITIES[currentBannerIndex] || ACTIVITIES[0];
      const container = document.getElementById('banner-slides');
      container.innerHTML = `
        <div onclick="openActivityModal(${act.id})" class="cursor-pointer w-full h-full bg-gradient-to-r ${act.gradient} p-8 sm:p-14 flex flex-col justify-center text-white relative group">
          <div class="max-w-3xl space-y-3 sm:space-y-4">
            <span class="inline-block px-3.5 py-1 rounded-full bg-white/25 backdrop-blur-sm text-xs sm:text-sm font-bold">${act.tag}</span>
            <h2 class="text-2xl sm:text-4xl font-black leading-tight group-hover:underline">${act.title}</h2>
            <p class="text-sm sm:text-base text-white/95 line-clamp-2">${act.summary}</p>
            <div class="pt-1 flex flex-wrap items-center gap-4 text-xs sm:text-sm font-semibold">
              <span><i class="fa-regular fa-clock mr-1.5"></i>活动时间：${act.time}</span>
              <span><i class="fa-solid fa-location-dot mr-1.5"></i>活动地点：${act.location}</span>
            </div>
            <div class="pt-2">
              <span class="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-cocoa-900 font-black text-xs sm:text-sm shadow-md">
                点击查看完整快闪策划案与报名 <i class="fa-solid fa-arrow-right text-peach-600"></i>
              </span>
            </div>
          </div>
        </div>
      `;

      const dots = document.getElementById('banner-dots');
      dots.innerHTML = ACTIVITIES.map((_, idx) => `
        <button onclick="goToBanner(${idx})" class="h-2.5 rounded-full transition-all ${idx === currentBannerIndex ? 'w-8 bg-white' : 'w-2.5 bg-white/50'}" aria-label="第${idx + 1}张海报"></button>
      `).join('');
    }

    function nextBanner() {
      currentBannerIndex = (currentBannerIndex + 1) % ACTIVITIES.length;
      renderBannerSlide();
    }

    function prevBanner() {
      currentBannerIndex = (currentBannerIndex - 1 + ACTIVITIES.length) % ACTIVITIES.length;
      renderBannerSlide();
    }

    function goToBanner(idx) {
      currentBannerIndex = idx;
      renderBannerSlide();
    }

    function startBannerAutoPlay() {
      if (bannerTimer) clearInterval(bannerTimer);
      bannerTimer = setInterval(nextBanner, 5500);
    }

    function renderActivityCards() {
      const grid = document.getElementById('activity-cards-grid');
      grid.innerHTML = ACTIVITIES.map(act => {
        const isMainPlan = Boolean(act.gameIntro);
        return `
          <div class="bg-white rounded-3xl border border-peach-200 overflow-hidden shadow-warm transition flex flex-col justify-between">
            <div class="p-6 sm:p-8 space-y-5">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <span class="px-3.5 py-1 rounded-full bg-peach-100 text-peach-700 text-xs font-bold">${act.tag}</span>
                <div class="flex items-center gap-4 text-xs sm:text-sm font-bold text-cocoa-800">
                  <span><i class="fa-regular fa-calendar text-peach-600 mr-1"></i>${act.time}</span>
                  <span><i class="fa-solid fa-location-dot text-peach-600 mr-1"></i>${act.location}</span>
                </div>
              </div>

              <div>
                <h3 class="font-black text-2xl text-cocoa-900">${act.title}</h3>
                <p class="text-sm text-cocoa-700 mt-2 leading-relaxed"><strong>活动目的：</strong>${act.purpose || act.summary}</p>
              </div>

              ${isMainPlan ? `
                <div class="grid grid-cols-1 lg:grid-cols-2 gap-5 pt-2">
                  <!-- 模块一：小耳的无声飞行棋 -->
                  <div class="rounded-2xl bg-peach-50/80 border border-peach-200 p-5 space-y-3">
                    <h4 class="font-black text-base text-cocoa-900 flex items-center gap-2">
                      <i class="fa-solid fa-dice text-peach-600"></i> ${act.gameIntro.name}
                    </h4>
                    <p class="text-xs text-cocoa-800 leading-relaxed">${act.gameIntro.desc}</p>
                    <div class="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-[11px] font-bold text-center">
                      <span class="py-1 px-2 rounded-lg bg-emerald-100 text-emerald-800">绿色 · 校园日常</span>
                      <span class="py-1 px-2 rounded-lg bg-blue-100 text-blue-800">蓝色 · 事务办理</span>
                      <span class="py-1 px-2 rounded-lg bg-amber-100 text-amber-800">黄色 · 出行交通</span>
                      <span class="py-1 px-2 rounded-lg bg-rose-100 text-rose-800">红色 · 突发应急</span>
                    </div>
                    <div class="pt-1">
                      <div class="text-xs font-black text-peach-700 mb-1.5">🎁 游戏排名奖品设置：</div>
                      <div class="grid grid-cols-2 gap-1.5 text-xs">
                        ${act.gameIntro.prizes.map(p => `
                          <div class="bg-white px-2.5 py-1.5 rounded-lg border border-peach-200/80">
                            <span class="font-bold text-peach-600">${p.rank}：</span><span class="text-cocoa-900">${p.name}</span>
                          </div>
                        `).join('')}
                      </div>
                    </div>
                  </div>

                  <!-- 模块二：科普展板：小耳的手语角 -->
                  <div class="rounded-2xl bg-peach-50/80 border border-peach-200 p-5 space-y-3 flex flex-col justify-between">
                    <div class="space-y-3">
                      <h4 class="font-black text-base text-cocoa-900 flex items-center gap-2">
                        <i class="fa-solid fa-chalkboard-user text-peach-600"></i> ${act.cornerIntro.name}
                      </h4>
                      <p class="text-xs text-cocoa-800 leading-relaxed">${act.cornerIntro.desc}</p>
                      <div class="space-y-2">
                        ${act.cornerIntro.items.map(it => `
                          <div class="bg-white p-3 rounded-xl border border-peach-200/80 text-xs">
                            <span class="font-black text-peach-700">【${it.medium}】</span>
                            <span class="text-cocoa-800">${it.content}</span>
                          </div>
                        `).join('')}
                      </div>
                    </div>
                    <div class="pt-2 flex flex-wrap gap-2">
                      <button onclick="openWordByTitle('前进')" class="px-3 py-1.5 rounded-xl bg-white hover:bg-peach-100 text-peach-700 font-bold text-xs border border-peach-200 transition">
                        先学游戏必备手语【前进】→
                      </button>
                    </div>
                  </div>
                </div>
              ` : ''}
            </div>

            <div class="px-6 sm:px-8 pb-6 flex flex-wrap items-center justify-end gap-3">
              <button onclick="openActivityModal(${act.id})" class="px-6 py-3 rounded-2xl bg-peach-500 hover:bg-peach-600 text-white font-bold text-sm shadow-sm transition">
                查看详情 & 报名参与活动
              </button>
            </div>
          </div>
        `;
      }).join('');
    }

    function openActivityModal(id) {
      const act = ACTIVITIES.find(a => a.id === id);
      if (!act) return;
      openModal(`
        <div class="space-y-5">
          <span class="px-3 py-1 rounded-full bg-peach-100 text-peach-700 text-xs font-bold">${act.tag}</span>
          <h2 class="text-2xl font-black text-cocoa-900">${act.title}</h2>
          <div class="p-4 rounded-2xl bg-peach-50 border border-peach-200 space-y-1.5 text-sm text-cocoa-800">
            <div><strong>活动时间：</strong>${act.time}</div>
            <div><strong>活动地点：</strong>${act.location}</div>
            <div><strong>活动目的：</strong>${act.purpose || act.summary}</div>
          </div>
          ${act.gameIntro ? `
            <div class="space-y-2 text-xs sm:text-sm text-cocoa-800 bg-white p-4 rounded-2xl border border-peach-200">
              <div class="font-black text-cocoa-900">${act.gameIntro.name}</div>
              <p class="leading-relaxed">${act.gameIntro.desc}</p>
            </div>
          ` : ''}
          <form onsubmit="submitActivitySignup(event, '${act.title}')" class="border-t border-peach-100 pt-4 space-y-3">
            <h3 class="font-bold text-cocoa-900 text-sm">快速报名通道（无需电话确认，仅发送文字通知）</h3>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input type="text" id="signup-name" required placeholder="您的称呼" class="px-3.5 py-2.5 rounded-xl bg-peach-50 border border-peach-200 text-sm" />
              <input type="text" id="signup-contact" required placeholder="微信号或接收短信手机号" class="px-3.5 py-2.5 rounded-xl bg-peach-50 border border-peach-200 text-sm" />
            </div>
            <button type="submit" class="w-full py-3 rounded-xl bg-peach-500 hover:bg-peach-600 text-white font-bold text-sm shadow-sm">
              确认提交报名
            </button>
          </form>
        </div>
      `);
    }

    function openNewActivityModal() {
      openModal(`
        <form onsubmit="submitNewActivity(event)" class="space-y-4">
          <span class="px-3 py-1 rounded-full bg-peach-100 text-peach-700 text-xs font-bold">活动广场 · 发起新活动</span>
          <h2 class="text-2xl font-black text-cocoa-900">发布线上 / 线下公益活动</h2>
          <div>
            <label class="block text-xs font-bold text-cocoa-900 mb-1">活动名称</label>
            <input type="text" id="new-act-title" required placeholder="例如：周末无声手语咖啡角" class="w-full px-4 py-2.5 rounded-xl bg-peach-50 border border-peach-200 text-sm" />
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-bold text-cocoa-900 mb-1">活动时间</label>
              <input type="text" id="new-act-time" required placeholder="例如：12月下旬 周六 14:30" class="w-full px-4 py-2.5 rounded-xl bg-peach-50 border border-peach-200 text-sm" />
            </div>
            <div>
              <label class="block text-xs font-bold text-cocoa-900 mb-1">活动地点</label>
              <input type="text" id="new-act-loc" required placeholder="例如：东十一架空层 / 线上会议室" class="w-full px-4 py-2.5 rounded-xl bg-peach-50 border border-peach-200 text-sm" />
            </div>
          </div>
          <div>
            <label class="block text-xs font-bold text-cocoa-900 mb-1">活动简介与目的</label>
            <textarea id="new-act-desc" rows="3" required placeholder="介绍活动流程、无障碍支持措施与参与方式..." class="w-full px-4 py-2.5 rounded-xl bg-peach-50 border border-peach-200 text-sm resize-none"></textarea>
          </div>
          <button type="submit" class="w-full py-3 rounded-xl bg-peach-500 hover:bg-peach-600 text-white font-bold text-sm shadow-sm">
            确认发布活动
          </button>
        </form>
      `);
    }

    async function submitNewActivity(e) {
      e.preventDefault();
      const title = document.getElementById('new-act-title').value.trim();
      const time = document.getElementById('new-act-time').value.trim();
      const location = document.getElementById('new-act-loc').value.trim();
      const summary = document.getElementById('new-act-desc').value.trim();

      const res = await TJDB.submitActivity(title, time, location, summary);
      if (!res.ok) {
        showToast('发布失败：' + res.error + '（若未配置数据库，请检查 js/config.js）');
        return;
      }

      ACTIVITIES.unshift({
        id: res.data?.[0]?.id ? DB_ACTIVITY_ID_OFFSET + res.data[0].id : Date.now(),
        title,
        tag: '最新发布 · 欢迎报名',
        time,
        location,
        gradient: 'from-rose-500 via-peach-500 to-amber-400',
        summary,
        purpose: summary
      });
      currentBannerIndex = 0;
      renderBannerSlide();
      renderActivityCards();
      closeModal();
      showToast('新活动已成功发布到活动广场！', 'success');
    }

    async function submitActivitySignup(e, title) {
      e.preventDefault();
      const name = document.getElementById('signup-name').value.trim();
      const contact = document.getElementById('signup-contact').value.trim();
      const res = await TJDB.submitSignup(title, name, contact);
      closeModal();
      if (!res.ok) {
        showToast('报名提交失败：' + res.error + '（若未配置数据库，请检查 js/config.js）');
        return;
      }
      showToast(`报名成功！已为您预留《${title}》参与名额`, 'success');
    }

    // 社群交流小组逻辑（初始空状态，仅保留发帖按钮）
    function filterForumTopic(topic) {
      currentForumTopic = topic;
      document.querySelectorAll('.forum-tag-btn').forEach(btn => {
        if (btn.textContent.includes(topic) || (topic === '全部' && btn.textContent.includes('全部'))) {
          btn.className = 'forum-tag-btn px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold bg-peach-500 text-white';
        } else {
          btn.className = 'forum-tag-btn px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold bg-peach-50 text-cocoa-800 hover:bg-peach-100';
        }
      });
      renderForumPosts();
    }

    function renderForumPosts() {
      const list = document.getElementById('forum-posts-list');
      const filtered = currentForumTopic === '全部'
        ? FORUM_POSTS
        : FORUM_POSTS.filter(p => p.topic === currentForumTopic);

      if (filtered.length === 0) {
        list.innerHTML = `
          <div class="bg-white rounded-3xl border border-dashed border-peach-300 p-12 text-center space-y-4 shadow-sm">
            <div class="w-16 h-16 mx-auto rounded-2xl bg-peach-100 text-peach-600 flex items-center justify-center text-2xl">
              <i class="fa-regular fa-comments"></i>
            </div>
            <h3 class="text-lg font-black text-cocoa-900">还没有帖子，期待您的第一条分享！</h3>
            <p class="text-xs sm:text-sm text-cocoa-700 max-w-md mx-auto">
              这里是属于听障伙伴与手语爱好者的自主交流空间，点击下方按钮即可发布新帖子并开启评论叠楼互动。
            </p>
            <button onclick="openNewPostModal()" class="px-6 py-3 rounded-2xl bg-peach-500 hover:bg-peach-600 text-white font-bold text-sm shadow-warm transition inline-flex items-center gap-2">
              <i class="fa-solid fa-pen-to-square"></i><span>立即发布第一篇帖子</span>
            </button>
          </div>
        `;
        return;
      }

      list.innerHTML = filtered.map(post => `
        <div onclick="openPostDetailModal(${post.id})" class="cursor-pointer bg-white rounded-3xl border border-peach-200 p-5 sm:p-6 shadow-sm hover:shadow-warm transition space-y-3">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2.5">
              <div class="w-8 h-8 rounded-full ${avatarColorClass(post.avatar)} font-bold text-xs flex items-center justify-center">${post.avatar}</div>
              <span class="font-bold text-sm text-cocoa-900">${post.author}</span>
              <span class="text-xs text-cocoa-700">· ${post.time}</span>
            </div>
            <span class="px-2.5 py-0.5 rounded-full bg-peach-100 text-peach-700 text-xs font-bold"># ${post.topic}</span>
          </div>
          <h3 class="text-lg sm:text-xl font-black text-cocoa-900 hover:text-peach-600 transition">${post.title}</h3>
          <p class="text-sm text-cocoa-700 line-clamp-2 leading-relaxed">${post.content}</p>
          ${(post.image_urls && post.image_urls.length) ? `
          <div class="flex flex-wrap gap-2 pt-1">
            ${post.image_urls.slice(0, 3).map((u, imgIdx) => `<img src="${u}" alt="帖子配图 ${imgIdx + 1}" class="w-20 h-20 object-cover rounded-xl border border-peach-200" />`).join('')}
          </div>` : ''}
          <div class="flex items-center justify-between pt-2 border-t border-peach-100 text-xs font-bold text-peach-700">
            <span><i class="fa-regular fa-comment-dots mr-1.5"></i>点击进入叠楼交流（共 ${post.replies.length} 条回复）</span>
            <span class="flex items-center gap-3">
              ${isMyPost(post.id) ? `<button onclick="event.stopPropagation(); deletePostById(${post.id})" class="text-rose-600 hover:underline"><i class="fa-regular fa-trash-can mr-1"></i>删除</button>` : ''}
              <span>查看帖子详情与全部回复 →</span>
            </span>
          </div>
        </div>
      `).join('');
    }

    function openPostDetailModal(postId, replyQuote = null) {
      const post = FORUM_POSTS.find(p => p.id === postId);
      if (!post) return;

      const repliesHtml = post.replies.length === 0
        ? `<div class="text-xs text-cocoa-700 text-center py-4 bg-peach-50/60 rounded-xl">暂无楼层回复，快来抢占 1 楼吧~</div>`
        : post.replies.map(r => `
          <div class="p-4 rounded-2xl bg-peach-50/80 border border-peach-200/80 space-y-1.5">
            <div class="flex items-center justify-between text-xs">
              <div class="flex items-center gap-2">
                <span class="px-2 py-0.5 rounded-md bg-peach-200 text-cocoa-900 font-black">${r.floor}楼</span>
                <span class="font-bold text-cocoa-900">${r.author}</span>
                <span class="text-cocoa-700">${r.time}</span>
              </div>
              <button onclick="setReplyQuote(${post.id}, ${r.floor}, '${r.author}', '${r.text.slice(0, 18).replace(/'/g, '')}')" class="text-peach-700 font-bold hover:underline">
                回复此楼
              </button>
            </div>
            ${r.quote ? `<div class="text-xs bg-white/80 border-l-2 border-peach-400 px-2.5 py-1 text-cocoa-700 rounded">${r.quote}...</div>` : ''}
            <p class="text-sm text-cocoa-900 leading-relaxed">${r.text}</p>
          </div>
        `).join('');

      openModal(`
        <div class="space-y-5">
          <div class="flex items-center gap-2">
            <span class="px-3 py-1 rounded-full bg-peach-100 text-peach-700 text-xs font-bold"># ${post.topic}</span>
            <span class="text-xs text-cocoa-700">发帖人：${post.author} · ${post.time}</span>
          </div>
          <h2 class="text-xl sm:text-2xl font-black text-cocoa-900">${post.title}</h2>
          <p class="text-sm sm:text-base text-cocoa-800 leading-relaxed bg-peach-50/50 p-4 rounded-2xl border border-peach-100">${post.content}</p>
          ${(post.image_urls && post.image_urls.length) ? `
          <div class="flex flex-wrap gap-2">
            ${post.image_urls.map((u, imgIdx) => `<a href="${u}" target="_blank" rel="noopener noreferrer" aria-label="放大查看帖子配图 ${imgIdx + 1}"><img src="${u}" alt="帖子配图 ${imgIdx + 1}" class="w-24 h-24 object-cover rounded-xl border border-peach-200 hover:opacity-80 transition" /></a>`).join('')}
          </div>` : ''}
          ${isMyPost(post.id) ? `<div class="flex justify-end"><button onclick="deletePostById(${post.id})" class="text-xs text-rose-600 font-bold hover:underline"><i class="fa-regular fa-trash-can mr-1"></i>删除这条帖子</button></div>` : ''}

          <div class="space-y-3 pt-2">
            <h3 class="font-black text-cocoa-900 text-sm">全部叠楼评论（${post.replies.length}）</h3>
            <div class="space-y-2.5 max-h-60 overflow-y-auto pr-1">
              ${repliesHtml}
            </div>
          </div>

          <form onsubmit="submitForumReply(event, ${post.id})" class="border-t border-peach-200 pt-4 space-y-2.5">
            <div id="reply-quote-banner" class="${replyQuote ? '' : 'hidden'} flex items-center justify-between bg-peach-100 px-3 py-1.5 rounded-xl text-xs font-bold text-peach-800">
              <span id="reply-quote-text">${replyQuote || ''}</span>
              <button type="button" onclick="clearReplyQuote()" class="text-cocoa-800 hover:text-black">取消引用</button>
            </div>
            <div class="flex items-center justify-between text-xs">
              <span class="text-cocoa-700">以 <strong class="text-cocoa-900">${getMyIdentity().name}</strong> 的身份回复</span>
              <button type="button" onclick="rerollIdentity(); openPostDetailModal(${post.id}, ${replyQuote ? `'${replyQuote.replace(/'/g, '')}'` : 'null'})" class="text-peach-700 font-bold hover:underline">换一个</button>
            </div>
            <div class="flex gap-2">
              <input type="text" id="reply-input-text" required placeholder="写下你的温暖回应，一起叠楼交流..." class="flex-1 px-4 py-2.5 rounded-xl bg-peach-50 border border-peach-200 text-sm focus:outline-none focus:border-peach-500" />
              <button type="submit" class="px-5 py-2.5 rounded-xl bg-peach-500 hover:bg-peach-600 text-white font-bold text-sm shrink-0">
                发送回复
              </button>
            </div>
          </form>
        </div>
      `);
    }

    let activeReplyQuote = null;
    function setReplyQuote(postId, floor, author, snippet) {
      activeReplyQuote = `回复 ${floor}楼 @${author}：${snippet}`;
      const banner = document.getElementById('reply-quote-banner');
      const txt = document.getElementById('reply-quote-text');
      if (banner && txt) {
        txt.textContent = activeReplyQuote;
        banner.classList.remove('hidden');
        document.getElementById('reply-input-text').focus();
      }
    }

    function clearReplyQuote() {
      activeReplyQuote = null;
      const banner = document.getElementById('reply-quote-banner');
      if (banner) banner.classList.add('hidden');
    }

    async function submitForumReply(e, postId) {
      e.preventDefault();
      const input = document.getElementById('reply-input-text');
      const text = input.value.trim();
      if (!text) return;
      const post = FORUM_POSTS.find(p => p.id === postId);
      if (post) {
        const floor = post.replies.length + 1;
        const my = getMyIdentity();
        const res = await TJDB.submitReply(postId, floor, my.name, text, activeReplyQuote);
        if (!res.ok) {
          showToast('回复发布失败：' + res.error);
          return;
        }
        const quote = activeReplyQuote;
        activeReplyQuote = null;
        post.replies.push({
          floor,
          author: my.name,
          time: '刚刚',
          text,
          quote
        });
        renderForumPosts();
        openPostDetailModal(postId);
        showToast('叠楼回复发布成功！', 'success');
      }
    }

    let pendingPostImages = [];

    function handlePostImageSelect(e) {
      const files = Array.from(e.target.files || []).filter(f => f.type.startsWith('image/'));
      if (files.length > 3) {
        showToast('最多选择 3 张图片');
        files.splice(3);
      }
      pendingPostImages = files;
      const box = document.getElementById('post-image-preview');
      if (!box) return;
      box.innerHTML = files.map((f, i) => `
        <div class="relative">
          <img src="${URL.createObjectURL(f)}" alt="待发布图片预览" class="w-20 h-20 object-cover rounded-xl border border-peach-200" />
          <button type="button" onclick="removePostImage(${i})" class="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-cocoa-900 text-white text-[10px] flex items-center justify-center">×</button>
        </div>
      `).join('');
    }

    function removePostImage(idx) {
      pendingPostImages.splice(idx, 1);
      const input = document.getElementById('new-post-images');
      if (input) input.value = '';
      const box = document.getElementById('post-image-preview');
      if (box) {
        box.innerHTML = pendingPostImages.map((f, i) => `
          <div class="relative">
            <img src="${URL.createObjectURL(f)}" alt="待发布图片预览" class="w-20 h-20 object-cover rounded-xl border border-peach-200" />
            <button type="button" onclick="removePostImage(${i})" class="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-cocoa-900 text-white text-[10px] flex items-center justify-center">×</button>
          </div>
        `).join('');
      }
    }

    function openNewPostModal() {
      const my = getMyIdentity();
      pendingPostImages = [];
      openModal(`
        <form onsubmit="submitNewPost(event)" class="space-y-4">
          <div class="flex items-center justify-between gap-3 bg-peach-50 border border-peach-200 rounded-2xl px-4 py-3">
            <div class="flex items-center gap-2.5">
              <div class="w-8 h-8 rounded-full ${avatarColorClass(my.avatar)} font-bold text-xs flex items-center justify-center">${my.avatar}</div>
              <div>
                <div class="text-[11px] text-cocoa-700">当前身份</div>
                <div class="font-black text-sm text-cocoa-900">${my.name}</div>
              </div>
            </div>
            <button type="button" onclick="rerollIdentity(); openNewPostModal()" class="text-xs font-bold text-peach-700 hover:underline whitespace-nowrap">换一个</button>
          </div>
          <h2 class="text-2xl font-black text-cocoa-900">发布新帖子到社群小组</h2>
          <div>
            <label class="block text-xs font-bold text-cocoa-900 mb-1">选择话题分类</label>
            <select id="new-post-topic" class="w-full px-4 py-2.5 rounded-xl bg-peach-50 border border-peach-200 text-sm">
              <option value="生活分享">生活分享</option>
              <option value="求职经验">求职经验</option>
              <option value="助听设备">助听设备测评</option>
              <option value="手语打卡">手语打卡</option>
            </select>
          </div>
          <div>
            <label class="block text-xs font-bold text-cocoa-900 mb-1">帖子标题</label>
            <input type="text" id="new-post-title" required placeholder="输入吸引同伴的标题..." class="w-full px-4 py-2.5 rounded-xl bg-peach-50 border border-peach-200 text-sm" />
          </div>
          <div>
            <label class="block text-xs font-bold text-cocoa-900 mb-1">正文内容</label>
            <textarea id="new-post-content" rows="4" required placeholder="分享你的生活日常、求职心得或助听体验..." class="w-full px-4 py-2.5 rounded-xl bg-peach-50 border border-peach-200 text-sm resize-none"></textarea>
          </div>
          <div>
            <label class="block text-xs font-bold text-cocoa-900 mb-1">添加图片（可选，最多 3 张，每张 ≤ 5MB）</label>
            <label class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-peach-50 border border-peach-200 text-sm font-bold text-peach-700 cursor-pointer hover:bg-peach-100 transition">
              <i class="fa-solid fa-image"></i><span>选择图片</span>
              <input type="file" id="new-post-images" accept="image/*" multiple class="hidden" />
            </label>
            <div id="post-image-preview" class="flex flex-wrap gap-2 mt-2"></div>
          </div>
          <button type="submit" id="new-post-submit-btn" class="w-full py-3 rounded-xl bg-peach-500 hover:bg-peach-600 text-white font-bold text-sm shadow-sm">
            立即发布帖子
          </button>
        </form>
      `);
      const input = document.getElementById('new-post-images');
      if (input) input.addEventListener('change', handlePostImageSelect);
    }

    async function submitNewPost(e) {
      e.preventDefault();
      const submitBtn = document.getElementById('new-post-submit-btn');
      const topic = document.getElementById('new-post-topic').value;
      const title = document.getElementById('new-post-title').value.trim();
      const content = document.getElementById('new-post-content').value.trim();
      const my = getMyIdentity();
      const ownerToken = getOwnerToken();

      // 先上传选中的图片，拿到公开 URL 后再写帖子记录
      let imageUrls = [];
      try {
        if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = '正在上传图片并发布...'; }
        for (const file of pendingPostImages) {
          if (file.size > 5 * 1024 * 1024) {
            showToast(`图片「${file.name}」超过 5MB，请换一张小一点的`);
            if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = '立即发布帖子'; }
            return;
          }
          const up = await TJDB.uploadPostImage(file, ownerToken);
          if (!up.ok) {
            showToast('图片上传失败：' + up.error);
            if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = '立即发布帖子'; }
            return;
          }
          imageUrls.push(up.url);
        }
      } catch (err) {
        showToast('图片上传出现异常：' + (err.message || err));
        if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = '立即发布帖子'; }
        return;
      }

      const res = await TJDB.submitPost(topic, my.name, my.avatar, title, content, imageUrls, ownerToken);
      closeModal();
      if (!res.ok) {
        showToast('发帖失败：' + res.error + '（若未配置数据库，请检查 js/config.js）');
        return;
      }
      const newId = res.data?.[0]?.id || Date.now();
      rememberMyPost(newId);
      FORUM_POSTS.unshift({
        id: newId,
        topic,
        author: my.name,
        avatar: my.avatar,
        time: '刚刚',
        title,
        content,
        image_urls: imageUrls,
        replies: []
      });
      filterForumTopic('全部');
      showToast('新帖子已发布到社群小组！', 'success');
    }

    async function deletePostById(postId) {
      if (!confirm('确定删除这条帖子吗？删除后无法恢复。')) return;
      const res = await TJDB.deletePost(postId, getOwnerToken());
      if (!res.ok) {
        showToast('删除失败：' + res.error);
        return;
      }
      forgetMyPost(postId);
      const idx = FORUM_POSTS.findIndex(p => p.id === postId);
      if (idx > -1) FORUM_POSTS.splice(idx, 1);
      closeModal();
      renderForumPosts();
      showToast('帖子已删除', 'success');
    }

    // ==================== 4. 听障服务逻辑 ====================
    function switchServiceSubTab(tab) {
      ['ai', 'connect', 'info'].forEach(key => {
        const view = document.getElementById(`subview-serv-${key}`);
        const btn = document.getElementById(`tab-serv-${key}`);
        if (key === tab) {
          view.classList.remove('hidden');
          btn.className = 'px-4 py-2.5 rounded-xl font-bold text-sm transition bg-accent-500 text-white shadow-sm';
        } else {
          view.classList.add('hidden');
          btn.className = 'px-4 py-2.5 rounded-xl font-bold text-sm transition text-cocoa-800 hover:text-cocoa-900';
        }
      });
    }

    function copyDoubaoPrompt() {
      const promptText = '你好豆包！我现在正在与听障朋友进行无障碍沟通，请帮我将接下来的对话整理成简明易懂、符合自然手语语序的文字，并帮我拆解关键手语动作要领。';
      copyTextValue(promptText, '豆包无障碍翻译指令词');
    }

    function copyTextValue(val, label) {
      const tempInput = document.createElement('input');
      tempInput.value = val;
      document.body.appendChild(tempInput);
      tempInput.select();
      document.execCommand('copy');
      document.body.removeChild(tempInput);
      showToast(`已复制${label}：${val}`, 'success');
    }

    function appendChatMessage(role, text) {
      const stream = document.getElementById('ai-chat-stream');
      const div = document.createElement('div');
      if (role === 'hearing') {
        div.className = 'flex items-start gap-3';
        div.innerHTML = `
          <div class="w-9 h-9 rounded-full bg-accent-200 text-cocoa-900 font-bold flex items-center justify-center shrink-0 text-xs">健听</div>
          <div class="bg-white rounded-2xl rounded-tl-none p-3.5 shadow-sm border border-peach-200 max-w-xl">
            <div class="text-xs text-cocoa-700 mb-1">健听人语音 · 实时转写</div>
            <p class="text-base sm:text-lg font-bold text-cocoa-900">${text}</p>
          </div>
        `;
      } else {
        div.className = 'flex items-start justify-end gap-3';
        div.innerHTML = `
          <div class="bg-accent-500 text-white rounded-2xl rounded-tr-none p-3.5 shadow-sm max-w-xl">
            <div class="text-xs text-accent-100 mb-1">我（听障用户） · 语音朗读已播报</div>
            <p class="text-base sm:text-lg font-bold">${text}</p>
          </div>
          <div class="w-9 h-9 rounded-full bg-cocoa-900 text-white font-bold flex items-center justify-center shrink-0 text-xs">我</div>
        `;
      }
      stream.appendChild(div);
      stream.scrollTop = stream.scrollHeight;
    }

    function speakTextOutLoud(text) {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = 'zh-CN';
        utter.rate = 0.95;
        window.speechSynthesis.speak(utter);
      }
    }

    function sendDeafMessage(text, shouldSpeak = true) {
      appendChatMessage('deaf', text);
      if (shouldSpeak) {
        speakTextOutLoud(text);
        showToast('已转为清晰语音播放给对方听', 'success');
      }
    }

    function sendTextAndSpeak() {
      const input = document.getElementById('deaf-text-input');
      const val = input.value.trim();
      if (!val) {
        showToast('请先输入您想表达的文字');
        return;
      }
      sendDeafMessage(val, true);
      input.value = '';
    }

    function translateToSignOrder() {
      const val = document.getElementById('deaf-text-input').value.trim();
      const hintBox = document.getElementById('sign-grammar-hint');
      if (!val) {
        showToast('请先输入一句中文，查看手语自然语序提示');
        return;
      }
      hintBox.classList.remove('hidden');
      hintBox.innerHTML = `<strong>自然手语语序参考：</strong>“${val}” → 建议按【时间/地点 + 对象 + 核心动作 + 疑问/表情】顺序打出手语，重点词放句尾加强表情。`;
    }

    // ==================== 真实摄像头连接与手语帧AI识别 ====================
    async function toggleSignCamera() {
      if (signCameraStream) {
        stopSignCamera();
      } else {
        await startSignCamera();
      }
    }

    async function startSignCamera() {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        showToast('当前浏览器或环境不支持调用设备摄像头，请检查权限或使用 HTTPS 访问');
        return;
      }

      const btn = document.getElementById('btn-camera-toggle');
      const tag = document.getElementById('cam-status-tag');
      const container = document.getElementById('sign-camera-container');
      const video = document.getElementById('sign-video-preview');

      try {
        btn.disabled = true;
        btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i><span>正在请求连接相机...</span>`;

        signCameraStream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: signCameraFacingMode,
            width: { ideal: 640 },
            height: { ideal: 480 }
          },
          audio: false
        });

        video.srcObject = signCameraStream;
        // 前置摄像头开启镜像，后置摄像头恢复正常方向
        video.style.transform = signCameraFacingMode === 'user' ? 'scaleX(-1)' : 'scaleX(1)';
        await video.play();

        container.classList.remove('hidden');
        tag.textContent = '相机已连接';
        tag.className = 'text-xs px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 font-bold';
        btn.innerHTML = `<i class="fa-solid fa-video-slash"></i><span>关闭手语识别摄像头</span>`;
        showToast('摄像头已真实连接！请将手势置于取景框内点击识别', 'success');
      } catch (err) {
        signCameraStream = null;
        tag.textContent = '未授权/无相机';
        tag.className = 'text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold';
        btn.innerHTML = `<i class="fa-solid fa-video"></i><span>开启真实摄像头识别手语</span>`;
        showToast('无法打开摄像头：请在浏览器地址栏允许相机访问权限，或检查设备相机是否被占用');
      } finally {
        btn.disabled = false;
      }
    }

    function stopSignCamera() {
      if (signCameraStream) {
        signCameraStream.getTracks().forEach(track => track.stop());
        signCameraStream = null;
      }
      const video = document.getElementById('sign-video-preview');
      const container = document.getElementById('sign-camera-container');
      const btn = document.getElementById('btn-camera-toggle');
      const tag = document.getElementById('cam-status-tag');

      if (video) video.srcObject = null;
      if (container) container.classList.add('hidden');
      if (tag) {
        tag.textContent = '相机已关闭';
        tag.className = 'text-xs px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold';
      }
      if (btn) {
        btn.innerHTML = `<i class="fa-solid fa-video"></i><span>开启真实摄像头识别手语</span>`;
      }
    }

    async function switchSignCameraFacing() {
      signCameraFacingMode = signCameraFacingMode === 'user' ? 'environment' : 'user';
      if (signCameraStream) {
        signCameraStream.getTracks().forEach(track => track.stop());
        signCameraStream = null;
      }
      await startSignCamera();
    }

    async function captureAndRecognizeSign() {
      if (!signCameraStream || isRecognizingSignFrame) return;
      const video = document.getElementById('sign-video-preview');
      const canvas = document.getElementById('sign-capture-canvas');
      const btn = document.getElementById('btn-recognize-frame');

      if (!video.videoWidth || !video.videoHeight) {
        showToast('摄像头画面正在初始化，请稍等一秒再点击识别');
        return;
      }

      isRecognizingSignFrame = true;
      btn.disabled = true;
      btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i><span>AI 正在识别手势...</span>`;

      try {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const base64Image = canvas.toDataURL('image/jpeg', 0.8).split(',')[1];

        const apiKey = "";
        const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`;
        const prompt = "你是一个专业的中国国家通用手语与自然手势识别无障碍助手。请观察这张来自听障用户摄像头的实时画面：1. 如果画面中有人做出手势或手语动作（如挥手打招呼、竖大拇指表示谢谢、指方向、数字手势、双手平推前进、抱拳求助、摇头/点头等），请直接翻译成一句自然、礼貌、口语化的中文短句，供现场健听服务人员阅读并语音播报；2. 如果画面中没有明显手势，请简短提示用户将手势举到胸前清晰区域。请只输出最终的一句中文短句，不要输出多余分析过程。";

        const payload = {
          contents: [{
            role: "user",
            parts: [
              { text: prompt },
              { inlineData: { mimeType: "image/jpeg", data: base64Image } }
            ]
          }]
        };

        let response = null;
        const delays = [1000, 2000, 4000];
        for (let attempt = 0; attempt <= delays.length; attempt++) {
          response = await fetch(apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          });
          if (response.ok || attempt === delays.length) break;
          await new Promise(res => setTimeout(res, delays[attempt]));
        }

        if (!response || !response.ok) {
          throw new Error('识别服务响应异常');
        }

        const result = await response.json();
        const recognizedText = result?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (recognizedText) {
          sendDeafMessage(`【相机手语识别】${recognizedText}`, true);
        } else {
          showToast('未识别到清晰手势，请将手举至胸前再试一次');
        }
      } catch (err) {
        showToast('手势画面抓拍完成，但AI视觉服务暂不可用，请检查网络后重试');
      } finally {
        isRecognizingSignFrame = false;
        btn.disabled = false;
        btn.innerHTML = `<i class="fa-solid fa-wand-magic-sparkles"></i><span>识别当前手语动作</span>`;
      }
    }

    function simulateHearingVoice() {
      const samples = [
        '好的，请您先在自助机取一下排队号，然后在三号窗口等候叫号（屏幕也会同步显示您的名字）。',
        '没问题，我把办理步骤写在纸条上给您，您核对一下信息对不对。',
        '前方左转直走五十米就是药房窗口了，祝您早日康复！'
      ];
      const pick = samples[Math.floor(Math.random() * samples.length)];
      appendChatMessage('hearing', pick);
      showToast('已捕获健听人语音并实时转写为文字');
    }

    function toggleSpeechRecognition() {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const btn = document.getElementById('btn-mic-toggle');
      const tag = document.getElementById('mic-status-tag');

      if (!SpeechRecognition) {
        showToast('当前浏览器不支持麦克风直接转写，已为您自动触发模拟语音演示');
        simulateHearingVoice();
        return;
      }

      if (isRecognizing && recognition) {
        recognition.stop();
        return;
      }

      recognition = new SpeechRecognition();
      recognition.lang = 'zh-CN';
      recognition.interimResults = false;

      recognition.onstart = () => {
        isRecognizing = true;
        tag.textContent = '正在聆听中...';
        tag.className = 'text-xs px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 font-bold animate-pulse';
        btn.innerHTML = `<i class="fa-solid fa-stop"></i><span>正在聆听（点击停止）</span>`;
      };

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        appendChatMessage('hearing', transcript);
      };

      recognition.onerror = () => {
        showToast('未检测到可用麦克风权限，可点击下方按钮模拟对话');
      };

      recognition.onend = () => {
        isRecognizing = false;
        tag.textContent = '待机中';
        tag.className = 'text-xs px-2 py-0.5 rounded-full bg-white text-cocoa-700 border border-peach-200';
        btn.innerHTML = `<i class="fa-solid fa-microphone-lines"></i><span>点击开始实时语音转文字</span>`;
      };

      recognition.start();
    }

    function clearChatMessages() {
      document.getElementById('ai-chat-stream').innerHTML = `
        <div class="text-center text-xs text-cocoa-700 py-6">对话已清空，您可以随时开始新的实时语音转文字沟通。</div>
      `;
    }

    function openFullscreenCard() {
      const messages = document.querySelectorAll('#ai-chat-stream p');
      const latestText = messages.length ? messages[messages.length - 1].textContent : '你好，我是听障人士，请用文字与我沟通，谢谢！';
      openModal(`
        <div class="py-8 text-center space-y-6">
          <span class="px-3 py-1 rounded-full bg-peach-100 text-peach-700 text-xs font-bold">面对面大字展示卡</span>
          <p class="text-3xl sm:text-4xl font-black text-cocoa-900 leading-snug tracking-wide">${latestText}</p>
          <p class="text-xs text-cocoa-700">可将手机屏幕面向服务人员或医生展示</p>
        </div>
      `);
    }

    function openVolunteerSignupModal() {
      openModal(`
        <form onsubmit="submitVolunteerForm(event)" class="space-y-4">
          <span class="px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold">公益志愿者招募 · 期待您的加入</span>
          <h2 class="text-2xl font-black text-cocoa-900">加入手语志愿翻译团队</h2>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-bold text-cocoa-900 mb-1">姓名</label>
              <input type="text" id="vol-name" required placeholder="请输入真实姓名" class="w-full px-3.5 py-2.5 rounded-xl bg-peach-50 border border-peach-200 text-sm" />
            </div>
            <div>
              <label class="block text-xs font-bold text-cocoa-900 mb-1">手语水平 / 资质</label>
              <select id="vol-level" class="w-full px-3.5 py-2.5 rounded-xl bg-peach-50 border border-peach-200 text-sm">
                <option>持有国家手语翻译员资格证</option>
                <option>熟练掌握国家通用手语</option>
                <option>熟练掌握地方自然手语</option>
                <option>手语学习者（愿参与文字辅助或快闪活动志愿）</option>
              </select>
            </div>
          </div>
          <div>
            <label class="block text-xs font-bold text-cocoa-900 mb-1">可参与志愿服务的时段 / 意向方向</label>
            <input type="text" id="vol-availability" required placeholder="例如：线上视频手语翻译 / 12月中旬东十一架空层快闪活动支持" class="w-full px-3.5 py-2.5 rounded-xl bg-peach-50 border border-peach-200 text-sm" />
          </div>
          <div>
            <label class="block text-xs font-bold text-cocoa-900 mb-1">联系方式（微信 / 邮箱）</label>
            <input type="text" id="vol-contact" required placeholder="也可直接添加客服微信 wwwTN27 联系" class="w-full px-3.5 py-2.5 rounded-xl bg-peach-50 border border-peach-200 text-sm" />
          </div>
          <button type="submit" class="w-full py-3 rounded-xl bg-peach-500 hover:bg-peach-600 text-white font-bold text-sm shadow-sm">
            提交志愿者申请
          </button>
        </form>
      `);
    }

    async function submitVolunteerForm(e) {
      e.preventDefault();
      const name = document.getElementById('vol-name').value.trim();
      const level = document.getElementById('vol-level').value;
      const availability = document.getElementById('vol-availability').value.trim();
      const contact = document.getElementById('vol-contact').value.trim();
      const res = await TJDB.submitVolunteer(name, level, availability, contact);
      closeModal();
      if (!res.ok) {
        showToast('申请提交失败：' + res.error + '（若未配置数据库，请检查 js/config.js）');
        return;
      }
      showToast('申请已提交！感谢您的加入，我们将在24小时内通过文字联系您', 'success');
    }

    // 帮扶资讯渲染
    function switchInfoCategory(cat) {
      currentInfoCat = cat;
      ['policy', 'rehab', 'job'].forEach(key => {
        const btn = document.getElementById(`info-cat-${key}`);
        if (key === cat) {
          btn.className = 'p-5 rounded-2xl bg-peach-500 text-white text-left shadow-warm transition';
          btn.querySelectorAll('p').forEach(p => p.className = 'text-xs opacity-90 mt-1');
        } else {
          btn.className = 'p-5 rounded-2xl bg-white hover:bg-peach-50 text-cocoa-900 border border-peach-200 text-left shadow-sm transition';
          btn.querySelectorAll('p').forEach(p => p.className = 'text-xs text-cocoa-700 mt-1');
        }
      });
      renderInfoContent(cat);
    }

    function renderInfoContent(cat) {
      const box = document.getElementById('info-content-area');
      if (cat === 'policy') {
        box.innerHTML = `
          <div class="space-y-4">
            <h2 class="text-xl sm:text-2xl font-black text-cocoa-900">听障人士相关帮扶政策汇编</h2>
            <div class="space-y-4">
              ${INFO_DATA.policy.map((p, idx) => `
                <div class="p-5 rounded-2xl bg-peach-50/70 border border-peach-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div class="space-y-1.5">
                    <div class="flex items-center gap-2">
                      <span class="px-2.5 py-0.5 rounded-full bg-peach-200 text-cocoa-900 text-xs font-bold">${p.tag}</span>
                      <span class="text-xs text-cocoa-700">${p.date}</span>
                    </div>
                    <h3 class="text-lg font-black text-cocoa-900">${p.title}</h3>
                    <p class="text-sm text-cocoa-700">${p.summary}</p>
                  </div>
                  <div class="flex sm:flex-col gap-2 shrink-0">
                    <button onclick="openPolicyDetailModal(${idx})" class="px-4 py-2.5 rounded-xl bg-peach-500 hover:bg-peach-600 text-white font-bold text-xs shadow-sm transition">
                      查看政策解读
                    </button>
                    <a href="${p.linkUrl}" target="_blank" rel="noopener noreferrer" class="px-4 py-2 rounded-xl bg-white hover:bg-peach-100 text-peach-700 font-bold text-xs border border-peach-200 text-center transition">
                      官方直达 ↗
                    </a>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        `;
      } else if (cat === 'rehab') {
        const cities = ['全部', '北京', '上海', '广州', '成都', '杭州'];
        const hospitals = currentRehabCity === '全部'
          ? INFO_DATA.rehab
          : INFO_DATA.rehab.filter(h => h.city === currentRehabCity);

        box.innerHTML = `
          <div class="space-y-5">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 class="text-xl sm:text-2xl font-black text-cocoa-900">全国重点听力康复医院与助听器验配中心</h2>
                <p class="text-xs sm:text-sm text-cocoa-700 mt-1">支持按城市筛选，点击电话号码可一键复制预约</p>
              </div>
              <div class="flex flex-wrap gap-1.5">
                ${cities.map(c => `
                  <button onclick="filterRehabCity('${c}')" class="px-3 py-1.5 rounded-full text-xs font-bold transition ${
                    currentRehabCity === c ? 'bg-peach-500 text-white' : 'bg-peach-50 text-cocoa-800 hover:bg-peach-100'
                  }">${c}</button>
                `).join('')}
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              ${hospitals.map(h => `
                <div class="p-5 rounded-2xl bg-peach-50/70 border border-peach-200 space-y-2.5">
                  <div class="flex items-center justify-between">
                    <span class="px-2.5 py-0.5 rounded-full bg-peach-200 text-cocoa-900 text-xs font-bold">${h.city} · ${h.level}</span>
                  </div>
                  <h3 class="text-lg font-black text-cocoa-900">${h.name}</h3>
                  <p class="text-xs text-cocoa-700"><strong>特色科室：</strong>${h.feature}</p>
                  <p class="text-xs text-cocoa-800"><i class="fa-solid fa-location-dot text-peach-600 mr-1.5"></i>${h.address}</p>
                  <div class="pt-2 flex items-center justify-between border-t border-peach-200/70">
                    <span class="text-sm font-black text-peach-700"><i class="fa-solid fa-phone mr-1.5"></i>${h.phone}</span>
                    <button onclick="copyPhoneNumber('${h.phone}', '${h.name}')" class="px-3.5 py-1.5 rounded-xl bg-white hover:bg-peach-100 text-cocoa-900 font-bold text-xs border border-peach-200 shadow-sm transition">
                      <i class="fa-regular fa-copy mr-1"></i>复制电话
                    </button>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        `;
      } else if (cat === 'job') {
        box.innerHTML = `
          <div class="space-y-4">
            <h2 class="text-xl sm:text-2xl font-black text-cocoa-900">最新听障友好就业资讯与直聘岗位</h2>
            <div class="space-y-4">
              ${INFO_DATA.job.map((j, idx) => `
                <div class="p-5 rounded-2xl bg-peach-50/70 border border-peach-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div class="space-y-2">
                    <div class="flex flex-wrap items-center gap-2">
                      <span class="text-base font-black text-peach-600">${j.salary}</span>
                      <span class="text-xs text-cocoa-700">· ${j.location}</span>
                    </div>
                    <h3 class="text-lg font-black text-cocoa-900">${j.title}</h3>
                    <div class="text-xs font-bold text-cocoa-800">${j.company}</div>
                    <div class="flex flex-wrap gap-1.5 pt-1">
                      ${j.tags.map(t => `<span class="px-2.5 py-0.5 rounded-md bg-white text-peach-700 text-xs font-bold border border-peach-200">${t}</span>`).join('')}
                    </div>
                  </div>
                  <div class="flex sm:flex-col gap-2 shrink-0">
                    <button onclick="openJobDetailModal(${idx})" class="px-4 py-2.5 rounded-xl bg-peach-500 hover:bg-peach-600 text-white font-bold text-xs shadow-sm transition">
                      岗位详情与投递
                    </button>
                    <a href="${j.linkUrl}" target="_blank" rel="noopener noreferrer" class="px-4 py-2 rounded-xl bg-white hover:bg-peach-100 text-peach-700 font-bold text-xs border border-peach-200 text-center transition">
                      残联就业网 ↗
                    </a>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        `;
      }
    }

    function filterRehabCity(city) {
      currentRehabCity = city;
      renderInfoContent('rehab');
    }

    function copyPhoneNumber(phone, name) {
      copyTextValue(phone, `【${name}】电话`);
    }

    function openPolicyDetailModal(idx) {
      const p = INFO_DATA.policy[idx];
      openModal(`
        <div class="space-y-4">
          <span class="px-3 py-1 rounded-full bg-peach-100 text-peach-700 text-xs font-bold">${p.tag}</span>
          <h2 class="text-2xl font-black text-cocoa-900">${p.title}</h2>
          <div class="p-4 rounded-2xl bg-peach-50 border border-peach-200 text-sm text-cocoa-800 whitespace-pre-line leading-relaxed">${p.detail}</div>
          <div class="flex justify-end gap-3">
            <button onclick="closeModal()" class="px-4 py-2 rounded-xl bg-peach-50 text-cocoa-900 font-bold text-sm">关闭</button>
            <a href="${p.linkUrl}" target="_blank" rel="noopener noreferrer" class="px-5 py-2 rounded-xl bg-peach-500 text-white font-bold text-sm">
              前往官方申报页面 ↗
            </a>
          </div>
        </div>
      `);
    }

    function openJobDetailModal(idx) {
      const j = INFO_DATA.job[idx];
      openModal(`
        <div class="space-y-4">
          <span class="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">无障碍友好认证岗位</span>
          <h2 class="text-2xl font-black text-cocoa-900">${j.title}</h2>
          <div class="text-sm font-bold text-peach-600">${j.company} · ${j.salary}</div>
          <p class="text-sm text-cocoa-800 bg-peach-50 p-4 rounded-2xl border border-peach-200 leading-relaxed">${j.detail}</p>
          <form onsubmit="submitJobApply(event, '${j.title}')" class="space-y-3 pt-2 border-t border-peach-100">
            <h3 class="font-bold text-cocoa-900 text-sm">无障碍文字简历直投（HR将通过微信/邮箱文字联系）</h3>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input type="text" id="job-name" required placeholder="您的姓名" class="px-3.5 py-2.5 rounded-xl bg-peach-50 border border-peach-200 text-sm" />
              <input type="text" id="job-contact" required placeholder="微信号 / 电子邮箱" class="px-3.5 py-2.5 rounded-xl bg-peach-50 border border-peach-200 text-sm" />
            </div>
            <button type="submit" class="w-full py-3 rounded-xl bg-peach-500 hover:bg-peach-600 text-white font-bold text-sm">
              一键发送文字求职意向
            </button>
          </form>
        </div>
      `);
    }

    async function submitJobApply(e, title) {
      e.preventDefault();
      const name = document.getElementById('job-name').value.trim();
      const contact = document.getElementById('job-contact').value.trim();
      const res = await TJDB.submitJob(title, name, contact);
      closeModal();
      if (!res.ok) {
        showToast('投递失败：' + res.error + '（若未配置数据库，请检查 js/config.js）');
        return;
      }
      showToast(`已成功投递【${title}】，HR将优先通过文字与您沟通！`, 'success');
    }

    async function submitContactForm(e) {
      e.preventDefault();
      const form = e.target;
      const name = form.querySelector('input').value.trim();
      const contact = form.querySelectorAll('input')[1].value.trim();
      const message = form.querySelector('textarea').value.trim();
      const res = await TJDB.submitContact(name, contact, message);
      if (!res.ok) {
        showToast('留言提交失败：' + res.error + '（若未配置数据库，请检查 js/config.js）');
        return;
      }
      form.reset();
      showToast('留言已收到！我们将在24小时内通过文字方式回复您', 'success');
    }

    // ==================== 通用弹窗控制器 ====================
    function openModal(htmlContent) {
      document.getElementById('modal-content').innerHTML = htmlContent;
      document.getElementById('modal-backdrop').classList.remove('hidden');
    }

    function closeModal() {
      document.getElementById('modal-backdrop').classList.add('hidden');
    }

    document.getElementById('modal-backdrop').addEventListener('click', function (e) {
      if (e.target === this) closeModal();
    });
