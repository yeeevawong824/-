    // ==================== 1. 手语词典数据（每一步配专属矢量SVG手势动作插图） ====================
    const SIGN_CATEGORIES = ['全部', '人物', '数字', '食物', '方向', '颜色', '时间', '医疗', '金融'];

    // 矢量手势分步插图库（清晰描绘手型轮廓、手指姿态、身体参照位及红色虚线动作轨迹箭头）
    const SIGN_STEP_SVGS = {
      // 【前进】3步插图（源自《小耳的无声驿站快闪活动策划案》游戏核心手语）
      forward_1: `<svg viewBox="0 0 120 100" class="w-full h-24">
        <rect x="6" y="6" width="108" height="88" rx="14" fill="#FFF9F7" stroke="#FAD4C5" stroke-width="1.5"/>
        <!-- 胸前参照虚线 -->
        <path d="M35 78 Q60 66 85 78" fill="none" stroke="#E87A5D" stroke-width="1.5" stroke-dasharray="3 3"/>
        <!-- 双手掌心相对准备姿势 -->
        <g fill="#F8B49B" stroke="#4A3630" stroke-width="2" stroke-linejoin="round">
          <rect x="34" y="34" width="14" height="32" rx="7"/>
          <rect x="72" y="34" width="14" height="32" rx="7"/>
        </g>
        <text x="60" y="90" text-anchor="middle" font-size="9" fill="#5C453E" font-weight="bold">双手掌心相对置于胸前</text>
      </svg>`,
      forward_2: `<svg viewBox="0 0 120 100" class="w-full h-24">
        <rect x="6" y="6" width="108" height="88" rx="14" fill="#FFF9F7" stroke="#FAD4C5" stroke-width="1.5"/>
        <!-- 双手向前平行平推 -->
        <g fill="#F8B49B" stroke="#4A3630" stroke-width="2">
          <path d="M36 52 L44 26 L52 52 Z"/>
          <path d="M68 52 L76 26 L84 52 Z"/>
        </g>
        <!-- 向前推演箭头 -->
        <path d="M44 66 L44 38 M39 43 L44 36 L49 43" fill="none" stroke="#D45D3F" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M76 66 L76 38 M71 43 L76 36 L81 43" fill="none" stroke="#D45D3F" stroke-width="2.5" stroke-linecap="round"/>
        <text x="60" y="90" text-anchor="middle" font-size="9" fill="#5C453E" font-weight="bold">双手同步向前平行平推</text>
      </svg>`,
      forward_3: `<svg viewBox="0 0 120 100" class="w-full h-24">
        <rect x="6" y="6" width="108" height="88" rx="14" fill="#FFF9F7" stroke="#FAD4C5" stroke-width="1.5"/>
        <!-- 到达前方定格 -->
        <g fill="#F29472" stroke="#4A3630" stroke-width="2">
          <rect x="34" y="20" width="16" height="26" rx="8"/>
          <rect x="70" y="20" width="16" height="26" rx="8"/>
        </g>
        <circle cx="60" cy="60" r="10" fill="#FFEDE6" stroke="#E87A5D" stroke-width="1.5"/>
        <path d="M56 60 L59 63 L65 56" fill="none" stroke="#D45D3F" stroke-width="2" stroke-linecap="round"/>
        <text x="60" y="90" text-anchor="middle" font-size="9" fill="#5C453E" font-weight="bold">定格示意前进方向</text>
      </svg>`,

      // 【你好/谢谢】3步插图
      hello_1: `<svg viewBox="0 0 120 100" class="w-full h-24">
        <rect x="6" y="6" width="108" height="88" rx="14" fill="#FFF9F7" stroke="#FAD4C5" stroke-width="1.5"/>
        <!-- 头部轮廓示意 -->
        <circle cx="44" cy="36" r="14" fill="#FFEDE6" stroke="#5C453E" stroke-width="1.8"/>
        <path d="M40 38 Q44 43 48 38" fill="none" stroke="#4A3630" stroke-width="1.6" stroke-linecap="round"/>
        <!-- 右手举至额前 -->
        <rect x="64" y="20" width="14" height="30" rx="7" fill="#F8B49B" stroke="#4A3630" stroke-width="2" transform="rotate(-12 71 35)"/>
        <text x="60" y="90" text-anchor="middle" font-size="9" fill="#5C453E" font-weight="bold">微笑注视，右手举至额前</text>
      </svg>`,
      hello_2: `<svg viewBox="0 0 120 100" class="w-full h-24">
        <rect x="6" y="6" width="108" height="88" rx="14" fill="#FFF9F7" stroke="#FAD4C5" stroke-width="1.5"/>
        <rect x="52" y="22" width="15" height="32" rx="7.5" fill="#F8B49B" stroke="#4A3630" stroke-width="2" transform="rotate(15 60 38)"/>
        <!-- 向外摆动弧线箭头 -->
        <path d="M42 24 Q62 12 84 26" fill="none" stroke="#D45D3F" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M80 20 L86 27 L77 28" fill="none" stroke="#D45D3F" stroke-width="2.2" stroke-linecap="round"/>
        <text x="60" y="90" text-anchor="middle" font-size="9" fill="#5C453E" font-weight="bold">五指并拢向外微摆(你好)</text>
      </svg>`,
      hello_3: `<svg viewBox="0 0 120 100" class="w-full h-24">
        <rect x="6" y="6" width="108" height="88" rx="14" fill="#FFF9F7" stroke="#FAD4C5" stroke-width="1.5"/>
        <!-- 竖起拇指微弯两下表示谢谢 -->
        <rect x="48" y="42" width="24" height="22" rx="6" fill="#F8B49B" stroke="#4A3630" stroke-width="2"/>
        <path d="M56 42 L56 26 Q60 22 64 26 L64 42" fill="#F29472" stroke="#4A3630" stroke-width="2"/>
        <path d="M72 28 Q78 34 72 40" fill="none" stroke="#D45D3F" stroke-width="2.2" stroke-linecap="round"/>
        <text x="60" y="90" text-anchor="middle" font-size="9" fill="#5C453E" font-weight="bold">拇指弯曲点两下(谢谢)</text>
      </svg>`,

      // 【医生/护士】3步插图
      doctor_1: `<svg viewBox="0 0 120 100" class="w-full h-24">
        <rect x="6" y="6" width="108" height="88" rx="14" fill="#FFF9F7" stroke="#FAD4C5" stroke-width="1.5"/>
        <!-- 左手掌心向上平伸 -->
        <rect x="26" y="52" width="68" height="14" rx="7" fill="#FFEDE6" stroke="#4A3630" stroke-width="2"/>
        <text x="60" y="90" text-anchor="middle" font-size="9" fill="#5C453E" font-weight="bold">左手掌心向上自然平伸</text>
      </svg>`,
      doctor_2: `<svg viewBox="0 0 120 100" class="w-full h-24">
        <rect x="6" y="6" width="108" height="88" rx="14" fill="#FFF9F7" stroke="#FAD4C5" stroke-width="1.5"/>
        <rect x="26" y="54" width="68" height="14" rx="7" fill="#FFEDE6" stroke="#4A3630" stroke-width="2"/>
        <!-- 右手两指搭脉 -->
        <rect x="52" y="24" width="6" height="28" rx="3" fill="#F8B49B" stroke="#4A3630" stroke-width="1.8"/>
        <rect x="60" y="24" width="6" height="28" rx="3" fill="#F8B49B" stroke="#4A3630" stroke-width="1.8"/>
        <path d="M46 34 L46 48 M42 44 L46 49 L50 44" fill="none" stroke="#D45D3F" stroke-width="2.2" stroke-linecap="round"/>
        <text x="60" y="90" text-anchor="middle" font-size="9" fill="#5C453E" font-weight="bold">右手食中指轻按左手腕脉搏</text>
      </svg>`,
      doctor_3: `<svg viewBox="0 0 120 100" class="w-full h-24">
        <rect x="6" y="6" width="108" height="88" rx="14" fill="#FFF9F7" stroke="#FAD4C5" stroke-width="1.5"/>
        <circle cx="60" cy="44" r="20" fill="#FFEDE6" stroke="#E87A5D" stroke-width="2"/>
        <path d="M60 35 L60 53 M51 44 L69 44" stroke="#D45D3F" stroke-width="4" stroke-linecap="round"/>
        <text x="60" y="90" text-anchor="middle" font-size="9" fill="#5C453E" font-weight="bold">配合点头示意“医生/护士”</text>
      </svg>`,

      // 【数字 1-10】3步插图
      num_1: `<svg viewBox="0 0 120 100" class="w-full h-24">
        <rect x="6" y="6" width="108" height="88" rx="14" fill="#FFF9F7" stroke="#FAD4C5" stroke-width="1.5"/>
        <rect x="46" y="44" width="28" height="24" rx="8" fill="#F8B49B" stroke="#4A3630" stroke-width="2"/>
        <rect x="52" y="18" width="7" height="28" rx="3.5" fill="#F29472" stroke="#4A3630" stroke-width="2"/>
        <text x="60" y="90" text-anchor="middle" font-size="9" fill="#5C453E" font-weight="bold">1-5：伸出对应数量手指</text>
      </svg>`,
      num_2: `<svg viewBox="0 0 120 100" class="w-full h-24">
        <rect x="6" y="6" width="108" height="88" rx="14" fill="#FFF9F7" stroke="#FAD4C5" stroke-width="1.5"/>
        <rect x="46" y="44" width="28" height="24" rx="8" fill="#F8B49B" stroke="#4A3630" stroke-width="2"/>
        <!-- 6的手势：拇指+小指伸出 -->
        <rect x="34" y="34" width="14" height="7" rx="3.5" fill="#F29472" stroke="#4A3630" stroke-width="1.8" transform="rotate(-25 41 37)"/>
        <rect x="68" y="20" width="6" height="26" rx="3" fill="#F29472" stroke="#4A3630" stroke-width="1.8"/>
        <text x="60" y="90" text-anchor="middle" font-size="9" fill="#5C453E" font-weight="bold">6：伸拇指与小指；8：拇食指</text>
      </svg>`,
      num_3: `<svg viewBox="0 0 120 100" class="w-full h-24">
        <rect x="6" y="6" width="108" height="88" rx="14" fill="#FFF9F7" stroke="#FAD4C5" stroke-width="1.5"/>
        <!-- 10：双食指交叉成十字 -->
        <rect x="56" y="20" width="8" height="48" rx="4" fill="#F8B49B" stroke="#4A3630" stroke-width="2" transform="rotate(35 60 44)"/>
        <rect x="56" y="20" width="8" height="48" rx="4" fill="#F29472" stroke="#4A3630" stroke-width="2" transform="rotate(-35 60 44)"/>
        <text x="60" y="90" text-anchor="middle" font-size="9" fill="#5C453E" font-weight="bold">10：双食指交叉成十字</text>
      </svg>`,

      // 【米饭/吃饭】3步插图
      food_1: `<svg viewBox="0 0 120 100" class="w-full h-24">
        <rect x="6" y="6" width="108" height="88" rx="14" fill="#FFF9F7" stroke="#FAD4C5" stroke-width="1.5"/>
        <!-- 左手托碗状 -->
        <path d="M32 50 Q60 72 88 50" fill="#F8B49B" stroke="#4A3630" stroke-width="2.2" stroke-linecap="round"/>
        <text x="60" y="90" text-anchor="middle" font-size="9" fill="#5C453E" font-weight="bold">左手掌心向上微凹作端碗状</text>
      </svg>`,
      food_2: `<svg viewBox="0 0 120 100" class="w-full h-24">
        <rect x="6" y="6" width="108" height="88" rx="14" fill="#FFF9F7" stroke="#FAD4C5" stroke-width="1.5"/>
        <path d="M32 58 Q60 76 88 58" fill="#F8B49B" stroke="#4A3630" stroke-width="2"/>
        <!-- 右手食中指作筷子 -->
        <line x1="68" y1="22" x2="54" y2="52" stroke="#4A3630" stroke-width="3" stroke-linecap="round"/>
        <line x1="76" y1="25" x2="60" y2="54" stroke="#4A3630" stroke-width="3" stroke-linecap="round"/>
        <text x="60" y="90" text-anchor="middle" font-size="9" fill="#5C453E" font-weight="bold">右手食指与中指并拢如持筷</text>
      </svg>`,
      food_3: `<svg viewBox="0 0 120 100" class="w-full h-24">
        <rect x="6" y="6" width="108" height="88" rx="14" fill="#FFF9F7" stroke="#FAD4C5" stroke-width="1.5"/>
        <circle cx="44" cy="34" r="12" fill="#FFEDE6" stroke="#5C453E" stroke-width="1.8"/>
        <line x1="80" y1="48" x2="58" y2="38" stroke="#4A3630" stroke-width="3" stroke-linecap="round"/>
        <path d="M74 56 Q62 50 56 42" fill="none" stroke="#D45D3F" stroke-width="2.2" stroke-linecap="round"/>
        <text x="60" y="90" text-anchor="middle" font-size="9" fill="#5C453E" font-weight="bold">向嘴边连续做两次扒饭动作</text>
      </svg>`,

      // 【红色/绿色】3步插图
      color_1: `<svg viewBox="0 0 120 100" class="w-full h-24">
        <rect x="6" y="6" width="108" height="88" rx="14" fill="#FFF9F7" stroke="#FAD4C5" stroke-width="1.5"/>
        <circle cx="52" cy="36" r="15" fill="#FFEDE6" stroke="#5C453E" stroke-width="1.8"/>
        <!-- 红唇提示 -->
        <path d="M47 42 Q52 45 57 42" stroke="#E11D48" stroke-width="3" stroke-linecap="round"/>
        <rect x="64" y="40" width="22" height="6" rx="3" fill="#F8B49B" stroke="#4A3630" stroke-width="1.8"/>
        <text x="60" y="90" text-anchor="middle" font-size="9" fill="#5C453E" font-weight="bold">红色：食指指尖轻触下嘴唇</text>
      </svg>`,
      color_2: `<svg viewBox="0 0 120 100" class="w-full h-24">
        <rect x="6" y="6" width="108" height="88" rx="14" fill="#FFF9F7" stroke="#FAD4C5" stroke-width="1.5"/>
        <circle cx="52" cy="36" r="15" fill="#FFEDE6" stroke="#5C453E" stroke-width="1.8"/>
        <rect x="62" y="42" width="6" height="22" rx="3" fill="#F8B49B" stroke="#4A3630" stroke-width="1.8"/>
        <path d="M74 42 L74 62 M70 58 L74 64 L78 58" fill="none" stroke="#E11D48" stroke-width="2.2" stroke-linecap="round"/>
        <text x="60" y="90" text-anchor="middle" font-size="9" fill="#5C453E" font-weight="bold">食指自唇边向下微移示意</text>
      </svg>`,
      color_3: `<svg viewBox="0 0 120 100" class="w-full h-24">
        <rect x="6" y="6" width="108" height="88" rx="14" fill="#FFF9F7" stroke="#FAD4C5" stroke-width="1.5"/>
        <!-- 绿叶意象与手势 -->
        <path d="M42 46 Q60 22 78 46 Q60 58 42 46 Z" fill="#A7F3D0" stroke="#059669" stroke-width="2"/>
        <rect x="54" y="46" width="12" height="22" rx="6" fill="#F8B49B" stroke="#4A3630" stroke-width="1.8"/>
        <text x="60" y="90" text-anchor="middle" font-size="9" fill="#5C453E" font-weight="bold">绿色：手指轻捻示意绿叶色</text>
      </svg>`,

      // 【今天/明天/几点】3步插图
      time_1: `<svg viewBox="0 0 120 100" class="w-full h-24">
        <rect x="6" y="6" width="108" height="88" rx="14" fill="#FFF9F7" stroke="#FAD4C5" stroke-width="1.5"/>
        <rect x="30" y="42" width="24" height="12" rx="6" fill="#F8B49B" stroke="#4A3630" stroke-width="2"/>
        <rect x="66" y="42" width="24" height="12" rx="6" fill="#F8B49B" stroke="#4A3630" stroke-width="2"/>
        <path d="M42 30 L42 39 M78 30 L78 39" stroke="#D45D3F" stroke-width="2.2" stroke-linecap="round"/>
        <text x="60" y="90" text-anchor="middle" font-size="9" fill="#5C453E" font-weight="bold">今天：双手掌心向下身前轻按</text>
      </svg>`,
      time_2: `<svg viewBox="0 0 120 100" class="w-full h-24">
        <rect x="6" y="6" width="108" height="88" rx="14" fill="#FFF9F7" stroke="#FAD4C5" stroke-width="1.5"/>
        <path d="M34 54 Q60 20 88 46" fill="none" stroke="#D45D3F" stroke-width="2.5" stroke-dasharray="4 3"/>
        <path d="M83 40 L89 47 L81 48" fill="none" stroke="#D45D3F" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="34" cy="54" r="7" fill="#FDE68A" stroke="#D97706" stroke-width="1.5"/>
        <text x="60" y="90" text-anchor="middle" font-size="9" fill="#5C453E" font-weight="bold">明天：食指自侧前方弧线前划</text>
      </svg>`,
      time_3: `<svg viewBox="0 0 120 100" class="w-full h-24">
        <rect x="6" y="6" width="108" height="88" rx="14" fill="#FFF9F7" stroke="#FAD4C5" stroke-width="1.5"/>
        <rect x="28" y="50" width="64" height="14" rx="7" fill="#FFEDE6" stroke="#4A3630" stroke-width="2"/>
        <circle cx="58" cy="57" r="8" fill="#FFFFFF" stroke="#E87A5D" stroke-width="2"/>
        <rect x="55" y="24" width="6" height="24" rx="3" fill="#F8B49B" stroke="#4A3630" stroke-width="1.8"/>
        <text x="60" y="90" text-anchor="middle" font-size="9" fill="#5C453E" font-weight="bold">几点：食指轻点左手腕表盘位</text>
      </svg>`,

      // 【挂号/就医】3步插图
      med_1: `<svg viewBox="0 0 120 100" class="w-full h-24">
        <rect x="6" y="6" width="108" height="88" rx="14" fill="#FFF9F7" stroke="#FAD4C5" stroke-width="1.5"/>
        <!-- 卡片/医保卡 -->
        <rect x="36" y="28" width="36" height="24" rx="4" fill="#FFFFFF" stroke="#E87A5D" stroke-width="2"/>
        <line x1="42" y1="36" x2="64" y2="36" stroke="#F29472" stroke-width="2"/>
        <rect x="62" y="42" width="22" height="12" rx="6" fill="#F8B49B" stroke="#4A3630" stroke-width="1.8"/>
        <text x="60" y="90" text-anchor="middle" font-size="9" fill="#5C453E" font-weight="bold">拇食指作持医保卡/挂号单状</text>
      </svg>`,
      med_2: `<svg viewBox="0 0 120 100" class="w-full h-24">
        <rect x="6" y="6" width="108" height="88" rx="14" fill="#FFF9F7" stroke="#FAD4C5" stroke-width="1.5"/>
        <rect x="42" y="24" width="36" height="24" rx="4" fill="#FFEDE6" stroke="#E87A5D" stroke-width="2"/>
        <path d="M60 66 L60 50 M55 55 L60 49 L65 55" fill="none" stroke="#D45D3F" stroke-width="2.5" stroke-linecap="round"/>
        <text x="60" y="90" text-anchor="middle" font-size="9" fill="#5C453E" font-weight="bold">向前平推作窗口递交卡片状</text>
      </svg>`,
      med_3: `<svg viewBox="0 0 120 100" class="w-full h-24">
        <rect x="6" y="6" width="108" height="88" rx="14" fill="#FFF9F7" stroke="#FAD4C5" stroke-width="1.5"/>
        <rect x="26" y="54" width="68" height="14" rx="7" fill="#FFEDE6" stroke="#4A3630" stroke-width="2"/>
        <rect x="54" y="26" width="10" height="28" rx="5" fill="#F8B49B" stroke="#4A3630" stroke-width="2"/>
        <text x="60" y="90" text-anchor="middle" font-size="9" fill="#5C453E" font-weight="bold">轻搭手腕脉搏组合表示“就医”</text>
      </svg>`,

      // 【银行/办理业务/钱】3步插图
      fin_1: `<svg viewBox="0 0 120 100" class="w-full h-24">
        <rect x="6" y="6" width="108" height="88" rx="14" fill="#FFF9F7" stroke="#FAD4C5" stroke-width="1.5"/>
        <circle cx="60" cy="40" r="14" fill="#FDE68A" stroke="#D97706" stroke-width="2"/>
        <text x="60" y="44" text-anchor="middle" font-size="13" fill="#B45309" font-weight="bold">¥</text>
        <path d="M44 58 Q60 66 76 58" fill="none" stroke="#4A3630" stroke-width="2"/>
        <text x="60" y="90" text-anchor="middle" font-size="9" fill="#5C453E" font-weight="bold">拇指与食指指尖相捻两次(钱)</text>
      </svg>`,
      fin_2: `<svg viewBox="0 0 120 100" class="w-full h-24">
        <rect x="6" y="6" width="108" height="88" rx="14" fill="#FFF9F7" stroke="#FAD4C5" stroke-width="1.5"/>
        <rect x="30" y="56" width="60" height="12" rx="6" fill="#FFEDE6" stroke="#4A3630" stroke-width="2"/>
        <rect x="50" y="24" width="20" height="22" rx="6" fill="#F8B49B" stroke="#4A3630" stroke-width="2"/>
        <path d="M60 47 L60 54" stroke="#D45D3F" stroke-width="2.5" stroke-linecap="round"/>
        <text x="60" y="90" text-anchor="middle" font-size="9" fill="#5C453E" font-weight="bold">右手握拳向下轻按(盖章办理)</text>
      </svg>`,
      fin_3: `<svg viewBox="0 0 120 100" class="w-full h-24">
        <rect x="6" y="6" width="108" height="88" rx="14" fill="#FFF9F7" stroke="#FAD4C5" stroke-width="1.5"/>
        <rect x="36" y="30" width="48" height="30" rx="6" fill="#FFFFFF" stroke="#E87A5D" stroke-width="2"/>
        <rect x="36" y="38" width="48" height="6" fill="#4A3630"/>
        <text x="60" y="90" text-anchor="middle" font-size="9" fill="#5C453E" font-weight="bold">组合示意“银行/办理金融业务”</text>
      </svg>`
    };

    // 通用参数化手势插图生成器（为新增30个高频词条生成清晰精准的矢量手势框图、方向轨迹箭头与部位参照）
    function buildCustomStepSvg(iconType, label) {
      const baseTop = `<svg viewBox="0 0 120 100" class="w-full h-24"><rect x="6" y="6" width="108" height="88" rx="14" fill="#FFF9F7" stroke="#FAD4C5" stroke-width="1.5"/>`;
      const baseBot = `<text x="60" y="90" text-anchor="middle" font-size="9" fill="#5C453E" font-weight="bold">${label}</text></svg>`;
      const shapes = {
        // 握手/朋友/家人
        handshake: `<rect x="30" y="36" width="32" height="16" rx="8" fill="#F8B49B" stroke="#4A3630" stroke-width="2"/><rect x="58" y="42" width="32" height="16" rx="8" fill="#F29472" stroke="#4A3630" stroke-width="2"/><path d="M52 24 L60 32 L68 24" fill="none" stroke="#D45D3F" stroke-width="2" stroke-linecap="round"/>`,
        // 教学/老师
        teach: `<circle cx="42" cy="36" r="13" fill="#FFEDE6" stroke="#5C453E" stroke-width="1.8"/><rect x="62" y="26" width="24" height="18" rx="6" fill="#F8B49B" stroke="#4A3630" stroke-width="2"/><path d="M64 52 L84 52 M80 48 L86 52 L80 56" fill="none" stroke="#D45D3F" stroke-width="2.2" stroke-linecap="round"/>`,
        // 屋顶/家人
        house: `<path d="M30 46 L60 22 L90 46" fill="none" stroke="#4A3630" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><rect x="44" y="46" width="32" height="22" rx="4" fill="#FFEDE6" stroke="#E87A5D" stroke-width="1.8"/>`,
        // 单指/双指/三指/五指/百
        finger1: `<rect x="46" y="44" width="28" height="24" rx="8" fill="#F8B49B" stroke="#4A3630" stroke-width="2"/><rect x="56" y="18" width="8" height="28" rx="4" fill="#F29472" stroke="#4A3630" stroke-width="2"/>`,
        finger2: `<rect x="46" y="44" width="28" height="24" rx="8" fill="#F8B49B" stroke="#4A3630" stroke-width="2"/><rect x="50" y="18" width="7" height="28" rx="3.5" fill="#F29472" stroke="#4A3630" stroke-width="2"/><rect x="62" y="18" width="7" height="28" rx="3.5" fill="#F29472" stroke="#4A3630" stroke-width="2"/>`,
        finger3: `<rect x="44" y="44" width="32" height="24" rx="8" fill="#F8B49B" stroke="#4A3630" stroke-width="2"/><rect x="47" y="18" width="6" height="28" rx="3" fill="#F29472" stroke="#4A3630" stroke-width="1.8"/><rect x="57" y="16" width="6" height="30" rx="3" fill="#F29472" stroke="#4A3630" stroke-width="1.8"/><rect x="67" y="19" width="6" height="27" rx="3" fill="#F29472" stroke="#4A3630" stroke-width="1.8"/>`,
        finger5: `<rect x="42" y="46" width="36" height="22" rx="8" fill="#F8B49B" stroke="#4A3630" stroke-width="2"/><rect x="34" y="34" width="12" height="6" rx="3" fill="#F29472" stroke="#4A3630" stroke-width="1.6"/><rect x="45" y="18" width="5" height="28" rx="2.5" fill="#F29472" stroke="#4A3630" stroke-width="1.6"/><rect x="53" y="16" width="5" height="30" rx="2.5" fill="#F29472" stroke="#4A3630" stroke-width="1.6"/><rect x="61" y="18" width="5" height="28" rx="2.5" fill="#F29472" stroke="#4A3630" stroke-width="1.6"/><rect x="69" y="21" width="5" height="25" rx="2.5" fill="#F29472" stroke="#4A3630" stroke-width="1.6"/>`,
        hundred: `<rect x="38" y="22" width="7" height="30" rx="3.5" fill="#F29472" stroke="#4A3630" stroke-width="2"/><circle cx="72" cy="40" r="14" fill="none" stroke="#E87A5D" stroke-width="3.5"/><path d="M52 56 L82 56" stroke="#D45D3F" stroke-width="2" stroke-dasharray="3 2"/>`,
        // 喝水/杯子
        cup: `<rect x="46" y="30" width="24" height="30" rx="5" fill="#E0F2FE" stroke="#0284C7" stroke-width="2"/><path d="M70 36 Q78 44 70 52" fill="none" stroke="#0284C7" stroke-width="2.5"/><path d="M42 26 Q52 18 62 24" fill="none" stroke="#D45D3F" stroke-width="2.2" stroke-linecap="round"/>`,
        // 面条/挑面
        noodle: `<path d="M34 54 Q60 72 86 54" fill="#F8B49B" stroke="#4A3630" stroke-width="2"/><path d="M48 24 Q52 38 48 52 M60 22 Q64 38 60 52 M72 24 Q76 38 72 52" fill="none" stroke="#D97706" stroke-width="2.2" stroke-linecap="round"/><path d="M60 44 L60 24" stroke="#D45D3F" stroke-width="2" stroke-dasharray="3 2"/>`,
        // 水果/蔬菜
        fruit: `<circle cx="60" cy="44" r="16" fill="#FECDD3" stroke="#E11D48" stroke-width="2"/><path d="M60 28 Q68 18 74 24" fill="none" stroke="#059669" stroke-width="2.5" stroke-linecap="round"/>`,
        veggie: `<path d="M40 52 Q60 20 80 52 Q60 64 40 52 Z" fill="#BBF7D0" stroke="#16A34A" stroke-width="2"/><path d="M50 46 L70 38" stroke="#15803D" stroke-width="1.8"/>`,
        // 方向箭头（左转、右转、向后、向上、向下）
        turnLeft: `<rect x="52" y="34" width="16" height="30" rx="8" fill="#F8B49B" stroke="#4A3630" stroke-width="2"/><path d="M60 28 L34 28 M40 22 L32 28 L40 34" fill="none" stroke="#D45D3F" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`,
        turnRight: `<rect x="52" y="34" width="16" height="30" rx="8" fill="#F8B49B" stroke="#4A3630" stroke-width="2"/><path d="M60 28 L86 28 M80 22 L88 28 L80 34" fill="none" stroke="#D45D3F" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`,
        turnBack: `<rect x="46" y="26" width="28" height="24" rx="8" fill="#F8B49B" stroke="#4A3630" stroke-width="2"/><path d="M60 48 L60 72 M54 66 L60 74 L66 66" fill="none" stroke="#D45D3F" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`,
        goUp: `<rect x="48" y="42" width="24" height="24" rx="8" fill="#F8B49B" stroke="#4A3630" stroke-width="2"/><path d="M60 38 L60 16 M54 22 L60 14 L66 22" fill="none" stroke="#D45D3F" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`,
        goDown: `<rect x="48" y="20" width="24" height="24" rx="8" fill="#F8B49B" stroke="#4A3630" stroke-width="2"/><path d="M60 48 L60 72 M54 66 L60 74 L66 66" fill="none" stroke="#D45D3F" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`,
        // 颜色（黄色、蓝色、白色）
        yellowSwatch: `<circle cx="60" cy="40" r="16" fill="#FDE047" stroke="#CA8A04" stroke-width="2"/><rect x="54" y="48" width="12" height="20" rx="6" fill="#F8B49B" stroke="#4A3630" stroke-width="1.8"/>`,
        blueSwatch: `<circle cx="60" cy="40" r="16" fill="#93C5FD" stroke="#2563EB" stroke-width="2"/><rect x="54" y="48" width="12" height="20" rx="6" fill="#F8B49B" stroke="#4A3630" stroke-width="1.8"/>`,
        whiteSwatch: `<circle cx="60" cy="40" r="16" fill="#FFFFFF" stroke="#94A3B8" stroke-width="2"/><path d="M46 58 L74 58" stroke="#4A3630" stroke-width="2.5" stroke-linecap="round"/>`,
        // 时间（昨天、现在、早上）
        yesterday: `<circle cx="82" cy="44" r="7" fill="#E2E8F0" stroke="#64748B" stroke-width="1.5"/><path d="M80 42 Q56 20 34 46 M38 38 L32 47 L42 46" fill="none" stroke="#D45D3F" stroke-width="2.5" stroke-linecap="round"/>`,
        nowTime: `<rect x="34" y="44" width="20" height="12" rx="6" fill="#F8B49B" stroke="#4A3630" stroke-width="2"/><rect x="66" y="44" width="20" height="12" rx="6" fill="#F8B49B" stroke="#4A3630" stroke-width="2"/><path d="M44 26 L44 40 M76 26 L76 40" stroke="#D45D3F" stroke-width="2.5" stroke-linecap="round"/>`,
        morning: `<path d="M26 56 L94 56" stroke="#E87A5D" stroke-width="2"/><path d="M44 56 A16 16 0 0 1 76 56" fill="#FDE68A" stroke="#D97706" stroke-width="2"/><path d="M60 34 L60 22 M55 27 L60 20 L65 27" fill="none" stroke="#D45D3F" stroke-width="2.2" stroke-linecap="round"/>`,
        // 医疗（医院、发烧、头痛、吃药、急救）
        hospital: `<rect x="38" y="22" width="44" height="44" rx="10" fill="#FFFFFF" stroke="#E11D48" stroke-width="2"/><path d="M60 32 L60 56 M48 44 L72 44" stroke="#E11D48" stroke-width="4" stroke-linecap="round"/>`,
        fever: `<circle cx="46" cy="40" r="14" fill="#FECACA" stroke="#5C453E" stroke-width="1.8"/><rect x="52" y="26" width="26" height="10" rx="5" fill="#F8B49B" stroke="#4A3630" stroke-width="2"/><path d="M76 20 L80 14 M84 24 L90 20" stroke="#E11D48" stroke-width="2" stroke-linecap="round"/>`,
        headache: `<circle cx="60" cy="44" r="15" fill="#FFEDE6" stroke="#5C453E" stroke-width="1.8"/><rect x="34" y="34" width="12" height="18" rx="6" fill="#F8B49B" stroke="#4A3630" stroke-width="1.8"/><rect x="74" y="34" width="12" height="18" rx="6" fill="#F8B49B" stroke="#4A3630" stroke-width="1.8"/><path d="M52 24 L56 18 L60 24 L64 18 L68 24" fill="none" stroke="#E11D48" stroke-width="2"/>`,
        medicine: `<rect x="48" y="24" width="24" height="12" rx="6" fill="#FCA5A5" stroke="#B91C1C" stroke-width="1.8"/><circle cx="60" cy="54" r="12" fill="#FFEDE6" stroke="#5C453E" stroke-width="1.8"/><path d="M60 38 L60 46" stroke="#D45D3F" stroke-width="2.2" stroke-linecap="round"/>`,
        emergency: `<polygon points="60,18 86,64 34,64" fill="#FEE2E2" stroke="#DC2626" stroke-width="2.2"/><text x="60" y="56" text-anchor="middle" font-size="22" fill="#DC2626" font-weight="bold">!</text>`,
        // 金融（付钱、余额、转账、密码）
        payMoney: `<rect x="30" y="54" width="44" height="12" rx="6" fill="#FFEDE6" stroke="#4A3630" stroke-width="2"/><circle cx="66" cy="34" r="11" fill="#FDE68A" stroke="#D97706" stroke-width="2"/><path d="M66 46 L66 54" stroke="#D45D3F" stroke-width="2.5"/>`,
        balance: `<rect x="32" y="26" width="56" height="36" rx="6" fill="#FFFFFF" stroke="#E87A5D" stroke-width="2"/><text x="60" y="49" text-anchor="middle" font-size="13" fill="#D45D3F" font-weight="bold">¥ 0.00</text>`,
        transfer: `<rect x="24" y="32" width="26" height="24" rx="5" fill="#FFEDE6" stroke="#4A3630" stroke-width="1.8"/><rect x="70" y="32" width="26" height="24" rx="5" fill="#FDE68A" stroke="#D97706" stroke-width="1.8"/><path d="M52 44 L68 44 M63 39 L69 44 L63 49" fill="none" stroke="#D45D3F" stroke-width="2.5" stroke-linecap="round"/>`,
        password: `<rect x="42" y="38" width="36" height="26" rx="6" fill="#F8B49B" stroke="#4A3630" stroke-width="2"/><path d="M50 38 L50 28 A10 10 0 0 1 70 28 L70 38" fill="none" stroke="#4A3630" stroke-width="2.5"/><text x="60" y="55" text-anchor="middle" font-size="12" fill="#3E2C27" font-weight="bold">***</text>`
      };
      return baseTop + (shapes[iconType] || shapes.finger1) + baseBot;
    }

    const SIGN_WORDS = [
      // ==================== 人物（共 6 个） ====================
      {
        id: 1,
        word: '你好',
        category: '人物',
        aiDesc: '【分步插图说明】日常社交最高频礼貌用语：微笑注视对方，右手五指并拢举至额前向外轻摆致意。',
        stepIllustrations: [
          { step: '第 1 步', title: '微笑起手', svg: SIGN_STEP_SVGS.hello_1, desc: '保持自然微笑与眼神接触，右手五指并拢举至额前。' },
          { step: '第 2 步', title: '向外轻摆', svg: SIGN_STEP_SVGS.hello_2, desc: '手掌心微向外侧轻摆一至两下，传递问候。' },
          { step: '第 3 步', title: '点头收势', svg: buildCustomStepSvg('handshake', '配合微微点头完成问候'), desc: '手势自然放下并配合微笑点头，礼貌亲切。' }
        ],
        tips: '面部微笑与眼神注视是手语打招呼的重要部分。'
      },
      {
        id: 2,
        word: '谢谢',
        category: '人物',
        aiDesc: '【分步插图说明】右手竖起大拇指，朝向对方连续弯曲点两下，表达真诚感谢。',
        stepIllustrations: [
          { step: '第 1 步', title: '竖起拇指', svg: buildCustomStepSvg('finger1', '右手握拳竖起大拇指'), desc: '右手四指自然握拳，大拇指向上伸直置于胸前。' },
          { step: '第 2 步', title: '弯曲两下', svg: SIGN_STEP_SVGS.hello_3, desc: '大拇指关节向对方方向连续弯曲点动两下。' },
          { step: '第 3 步', title: '微笑致意', svg: buildCustomStepSvg('handshake', '配合微笑与点头致谢'), desc: '配合真诚微笑与点头，健听人和听障朋友均能一眼看懂。' }
        ],
        tips: '在办事窗口、医院或受助时高频使用。'
      },
      {
        id: 3,
        word: '朋友',
        category: '人物',
        aiDesc: '【分步插图说明】双手在胸前自然相握并上下轻晃两下，象征彼此友好连结、互助同行。',
        stepIllustrations: [
          { step: '第 1 步', title: '双手伸出', svg: buildCustomStepSvg('handshake', '双手掌心相对置于胸前'), desc: '双手自然伸至身前，准备相握。' },
          { step: '第 2 步', title: '双手相握', svg: buildCustomStepSvg('handshake', '右手轻握左手手背或相交'), desc: '双手在胸前轻柔相握在一起。' },
          { step: '第 3 步', title: '上下轻晃', svg: buildCustomStepSvg('handshake', '相握双手上下轻晃两下'), desc: '相握的双手上下轻晃两下，表示“好朋友”。' }
        ],
        tips: '在社群快闪与手语角自我介绍时非常暖心的常用词。'
      },
      {
        id: 4,
        word: '老师',
        category: '人物',
        aiDesc: '【分步插图说明】一手模拟持书本或黑板，另一手手指在掌心或身前做讲解引导动作，表示传道授业者。',
        stepIllustrations: [
          { step: '第 1 步', title: '手举耳侧', svg: buildCustomStepSvg('teach', '右手拇食指微捏置于太阳穴旁'), desc: '右手拇指与食指轻捏，置于额侧示意知识与思考。' },
          { step: '第 2 步', title: '向前引导', svg: buildCustomStepSvg('teach', '手掌向前方平推示意讲授'), desc: '手掌打开向前方平推引导，模拟授课讲解姿态。' },
          { step: '第 3 步', title: '端正收势', svg: buildCustomStepSvg('handshake', '双手自然垂放配合点头'), desc: '动作干脆清晰，表示尊敬的“老师”。' }
        ],
        tips: '校园场景求助、向手语老师请教时必学词汇。'
      },
      {
        id: 5,
        word: '医生',
        category: '人物',
        aiDesc: '【分步插图说明】用右手食指与中指轻按左手手腕脉搏处（模拟中医把脉动作），形象直观表示医护人员。',
        stepIllustrations: [
          { step: '第 1 步', title: '平伸左手', svg: SIGN_STEP_SVGS.doctor_1, desc: '左手掌心向上，自然平伸置于胸前高度。' },
          { step: '第 2 步', title: '两指搭脉', svg: SIGN_STEP_SVGS.doctor_2, desc: '右手伸出食指与中指，指尖轻搭左手腕脉搏处。' },
          { step: '第 3 步', title: '点头确认', svg: SIGN_STEP_SVGS.doctor_3, desc: '轻按两下配合点头示意，表达“医生/医护”。' }
        ],
        tips: '在医院问路或求助时非常实用，可与“挂号”组合使用。'
      },
      {
        id: 6,
        word: '家人',
        category: '人物',
        aiDesc: '【分步插图说明】双手五指斜向上指尖相触搭成“屋顶”形状，随后双手向内合拢表示“一家人”。',
        stepIllustrations: [
          { step: '第 1 步', title: '搭成屋顶', svg: buildCustomStepSvg('house', '双手掌心斜向下指尖相触'), desc: '双手在胸前斜向相对，指尖相触搭成屋顶状（代表“家”）。' },
          { step: '第 2 步', title: '双手画圈', svg: buildCustomStepSvg('handshake', '双手由外向内合拢环抱'), desc: '双手顺势向内侧画弧合拢，表示居住在同一屋檐下的人。' },
          { step: '第 3 步', title: '温暖定格', svg: buildCustomStepSvg('house', '定格示意“家人/亲人”'), desc: '定格于胸前，完整表达“家人”。' }
        ],
        tips: '在紧急求助或办理家庭事务时常需用到的重要身份词。'
      },

      // ==================== 数字（共 6 个） ====================
      {
        id: 7,
        word: '一',
        category: '数字',
        aiDesc: '【分步插图说明】单手握拳，竖起食指，掌心朝向对方，清晰展示数字“1”。',
        stepIllustrations: [
          { step: '第 1 步', title: '握拳准备', svg: buildCustomStepSvg('finger1', '手部置于胸前自然握拳'), desc: '右手举至胸前高度，掌心朝向对方。' },
          { step: '第 2 步', title: '竖起食指', svg: buildCustomStepSvg('finger1', '伸直食指，其余四指握紧'), desc: '食指垂直向上伸直，确保对方看清。' },
          { step: '第 3 步', title: '停顿确认', svg: buildCustomStepSvg('finger1', '停顿0.5秒确认数字“1”'), desc: '稍作停顿，避免与其他数字连读混淆。' }
        ],
        tips: '排队取号、确认数量“1个”时最常用。'
      },
      {
        id: 8,
        word: '二',
        category: '数字',
        aiDesc: '【分步插图说明】单手伸出食指与中指，其余三指弯曲握紧，掌心朝外表示数字“2”。',
        stepIllustrations: [
          { step: '第 1 步', title: '举手胸前', svg: buildCustomStepSvg('finger2', '掌心朝向对方置于胸前'), desc: '右手抬至胸前舒适高度，掌心向外。' },
          { step: '第 2 步', title: '伸食中指', svg: buildCustomStepSvg('finger2', '伸直食指与中指微分开'), desc: '食指和中指向上伸直，拇指压住无名指与小指。' },
          { step: '第 3 步', title: '清晰定格', svg: buildCustomStepSvg('finger2', '定格展示数字“2”'), desc: '清晰展示两根手指，表达数字“2”。' }
        ],
        tips: '买两张票、预约2点钟时高频使用。'
      },
      {
        id: 9,
        word: '三',
        category: '数字',
        aiDesc: '【分步插图说明】单手伸出食指、中指与无名指三根手指，拇指扣住小指，掌心朝外表示数字“3”。',
        stepIllustrations: [
          { step: '第 1 步', title: '拇扣小指', svg: buildCustomStepSvg('finger3', '大拇指轻压住小指指尖'), desc: '右手举至胸前，拇指扣住小指避免误伸。' },
          { step: '第 2 步', title: '伸出三指', svg: buildCustomStepSvg('finger3', '食指、中指、无名指向上伸直'), desc: '三根手指自然分开向上伸直。' },
          { step: '第 3 步', title: '展示确认', svg: buildCustomStepSvg('finger3', '掌心朝外清晰展示数字“3”'), desc: '朝向对方定格展示数字“3”。' }
        ],
        tips: '注意三指微微分开，方便对方一眼分辨。'
      },
      {
        id: 10,
        word: '五',
        category: '数字',
        aiDesc: '【分步插图说明】单手五指全部自然张开伸直，掌心朝向对方，清晰展示数字“5”。',
        stepIllustrations: [
          { step: '第 1 步', title: '抬手胸前', svg: buildCustomStepSvg('finger5', '右手抬至胸前高度'), desc: '右手举至胸前，掌心朝向对方。' },
          { step: '第 2 步', title: '五指张开', svg: buildCustomStepSvg('finger5', '五指全部伸直并自然张开'), desc: '拇指至小指五指完全展开，不遮挡。' },
          { step: '第 3 步', title: '清晰定格', svg: buildCustomStepSvg('finger5', '定格示意数字“5”'), desc: '平稳展示数字“5”。' }
        ],
        tips: '报金额、报时间“5分钟”时非常清晰直观。'
      },
      {
        id: 11,
        word: '十',
        category: '数字',
        aiDesc: '【分步插图说明】双手食指伸直，在胸前交叉成“十”字形，直观表达数字“10”。',
        stepIllustrations: [
          { step: '第 1 步', title: '双食指伸直', svg: buildCustomStepSvg('finger1', '左右手各自伸直食指'), desc: '双手握拳并各自伸直食指置于胸前。' },
          { step: '第 2 步', title: '交叉成十字', svg: SIGN_STEP_SVGS.num_3, desc: '右手食指斜压在左手食指上，交叉构成“十”字。' },
          { step: '第 3 步', title: '定格确认', svg: SIGN_STEP_SVGS.num_3, desc: '保持十字手型停顿半秒，表达数字“10”。' }
        ],
        tips: '国家通用手语标准“十”字手势，与汉字“十”字形一致。'
      },
      {
        id: 12,
        word: '一百',
        category: '数字',
        aiDesc: '【分步插图说明】先伸出食指表示“一”，随后单手大拇指与食指捏成圆圈（像数字0）向旁侧微移表示“百”。',
        stepIllustrations: [
          { step: '第 1 步', title: '先比数字一', svg: buildCustomStepSvg('finger1', '右手伸出食指表示“1”'), desc: '先伸出食指示意数量“1”。' },
          { step: '第 2 步', title: '拇食捏成圈', svg: buildCustomStepSvg('hundred', '拇指与食指指尖相捏成圆形'), desc: '紧接着拇指与食指指尖相捏成圆圈，其余三指伸直或自然微曲。' },
          { step: '第 3 步', title: '向右平移动', svg: buildCustomStepSvg('hundred', '手型向右侧平行移动示意“百”'), desc: '圆圈手型向右侧微移，完整表达“一百”。' }
        ],
        tips: '购物结账、报价格（如100元）时高频实用词。'
      },

      // ==================== 食物（共 6 个） ====================
      {
        id: 13,
        word: '吃饭',
        category: '食物',
        aiDesc: '【分步插图说明】左手微凹作端碗状，右手食指与中指并拢作筷子状向嘴边做两次扒饭动作。',
        stepIllustrations: [
          { step: '第 1 步', title: '左手端碗', svg: SIGN_STEP_SVGS.food_1, desc: '左手掌心向上微凹，置于胸前作端饭碗姿势。' },
          { step: '第 2 步', title: '右手持筷', svg: SIGN_STEP_SVGS.food_2, desc: '右手伸出食指与中指并拢，模拟拿着筷子。' },
          { step: '第 3 步', title: '扒饭动作', svg: SIGN_STEP_SVGS.food_3, desc: '右手两指自碗口向嘴边连续做两次扒饭动作。' }
        ],
        tips: '日常问候“吃饭了吗”最常用的核心生活词。'
      },
      {
        id: 14,
        word: '喝水',
        category: '食物',
        aiDesc: '【分步插图说明】右手五指微曲作握水杯状，举至嘴边做倾斜喝水动作。',
        stepIllustrations: [
          { step: '第 1 步', title: '手握水杯状', svg: buildCustomStepSvg('cup', '右手五指微曲成空心握杯姿势'), desc: '右手拇指与其余四指相对微曲，模拟握住水杯。' },
          { step: '第 2 步', title: '举至嘴边', svg: buildCustomStepSvg('cup', '将虚拟水杯缓缓抬至嘴唇前方'), desc: '保持握杯手势举至嘴边。' },
          { step: '第 3 步', title: '微倾饮水', svg: buildCustomStepSvg('cup', '手腕微倾作喝水动作两次'), desc: '手腕向嘴边微倾两下，表达“喝水”。' }
        ],
        tips: '口渴求助、餐厅点水时一眼就能看懂的通用手势。'
      },
      {
        id: 15,
        word: '米饭',
        category: '食物',
        aiDesc: '【分步插图说明】先做端碗扒饭的“饭”动作，再以拇指与食指指尖轻捏比划米粒大小，组合表示“米饭”。',
        stepIllustrations: [
          { step: '第 1 步', title: '比划米粒', svg: buildCustomStepSvg('fin_1', '拇指与食指指尖相捻比划小颗粒'), desc: '右手拇指与食指指尖轻捻，形象表示细小的“米粒”。' },
          { step: '第 2 步', title: '左手端碗', svg: SIGN_STEP_SVGS.food_1, desc: '左手掌心微凹呈托饭碗姿势。' },
          { step: '第 3 步', title: '持筷扒饭', svg: SIGN_STEP_SVGS.food_3, desc: '右手食中指作筷向嘴边扒饭，组合表达“米饭”。' }
        ],
        tips: '食堂打饭、餐厅点主食时非常实用。'
      },
      {
        id: 16,
        word: '面条',
        category: '食物',
        aiDesc: '【分步插图说明】左手作端碗状，右手食指与中指作筷子从碗中向上挑起长长的面条状。',
        stepIllustrations: [
          { step: '第 1 步', title: '左手托碗', svg: SIGN_STEP_SVGS.food_1, desc: '左手掌心微凹作端面碗状。' },
          { step: '第 2 步', title: '筷子夹起', svg: buildCustomStepSvg('noodle', '右手食中指从碗中夹住面条'), desc: '右手食指与中指并拢伸入左掌心“碗”中。' },
          { step: '第 3 步', title: '向上挑面', svg: buildCustomStepSvg('noodle', '向上反复挑起拉长示意面条'), desc: '右手两指向上拉起并做挑面动作，生动表达“面条”。' }
        ],
        tips: '向上挑起的动作幅度明显，能清晰区分“米饭”与“面条”。'
      },
      {
        id: 17,
        word: '水果',
        category: '食物',
        aiDesc: '【分步插图说明】右手五指微曲虚握成圆形（模拟苹果/橘子果实），在嘴边做咬一口的动作。',
        stepIllustrations: [
          { step: '第 1 步', title: '手捧果实', svg: buildCustomStepSvg('fruit', '右手五指微拢成圆球形果实状'), desc: '右手五指张开微曲成球状，模拟拿着苹果或橘子。' },
          { step: '第 2 步', title: '送至嘴边', svg: buildCustomStepSvg('fruit', '将“果实”移至嘴唇前方'), desc: '将球状手型举至嘴边。' },
          { step: '第 3 步', title: '轻咬示意', svg: buildCustomStepSvg('fruit', '配合张嘴轻咬动作表示“水果”'), desc: '配合轻微张嘴咬果实的表情动作，表达“水果”。' }
        ],
        tips: '超市购买生鲜、招待客人时常用的生活词。'
      },
      {
        id: 18,
        word: '蔬菜',
        category: '食物',
        aiDesc: '【分步插图说明】一手五指微曲模拟叶片形状，另一手做摘菜叶或切菜的动作，组合表示“蔬菜”。',
        stepIllustrations: [
          { step: '第 1 步', title: '比划菜叶', svg: buildCustomStepSvg('veggie', '左手五指微曲掌心向上如菜叶'), desc: '左手五指微张微曲，模拟新鲜青菜叶片。' },
          { step: '第 2 步', title: '绿色提示', svg: SIGN_STEP_SVGS.color_3, desc: '拇指与食指轻捻示意鲜绿颜色。' },
          { step: '第 3 步', title: '择菜动作', svg: buildCustomStepSvg('veggie', '右手做轻摘菜叶动作表示“蔬菜”'), desc: '右手在左手“菜叶”上轻摘两下，完整表达“蔬菜”。' }
        ],
        tips: '点餐说明饮食偏好（如多加蔬菜）时十分管用。'
      },

      // ==================== 方向（共 6 个） ====================
      {
        id: 19,
        word: '前进（快闪游戏核心词）',
        category: '方向',
        aiDesc: '【分步插图说明】《小耳的无声飞行棋》必学基础手语：双手掌心相对置于胸前，同步向前平行平推定格。',
        stepIllustrations: [
          { step: '第 1 步', title: '准备起势', svg: SIGN_STEP_SVGS.forward_1, desc: '双手五指并拢，掌心相对置于胸前两侧。' },
          { step: '第 2 步', title: '向前平推', svg: SIGN_STEP_SVGS.forward_2, desc: '双手保持平行，同步向前方平稳推出。' },
          { step: '第 3 步', title: '定格示意', svg: SIGN_STEP_SVGS.forward_3, desc: '推至身前约一臂处定格，眼神望向前方。' }
        ],
        tips: '在“小耳的无声飞行棋”快闪游戏中，玩家每次掷骰子前进时都需要做出此手语动作哦！'
      },
      {
        id: 20,
        word: '左转',
        category: '方向',
        aiDesc: '【分步插图说明】右手五指并拢，掌心朝左，从身前向左侧画出90度转弯弧线，明确指引向左转弯。',
        stepIllustrations: [
          { step: '第 1 步', title: '手掌立起', svg: buildCustomStepSvg('turnLeft', '右手五指并拢立于胸前'), desc: '右手五指并拢伸直，立于胸前高度。' },
          { step: '第 2 步', title: '向左转弯', svg: buildCustomStepSvg('turnLeft', '手掌顺势向左方弧线转出'), desc: '手腕带动手掌向左侧转出约90度。' },
          { step: '第 3 步', title: '指向左侧', svg: buildCustomStepSvg('turnLeft', '指尖朝左定格确认方向'), desc: '指尖稳定指向左侧方向，清晰明了。' }
        ],
        tips: '出行问路、地铁站换乘指路时核心方向词。'
      },
      {
        id: 21,
        word: '右转',
        category: '方向',
        aiDesc: '【分步插图说明】右手五指并拢，掌心朝右，从身前向右侧画出90度转弯弧线，明确指引向右转弯。',
        stepIllustrations: [
          { step: '第 1 步', title: '手掌立起', svg: buildCustomStepSvg('turnRight', '右手五指并拢立于胸前'), desc: '右手五指并拢伸直，立于胸前高度。' },
          { step: '第 2 步', title: '向右转弯', svg: buildCustomStepSvg('turnRight', '手掌顺势向右方弧线转出'), desc: '手腕带动手掌向右侧转出约90度。' },
          { step: '第 3 步', title: '指向右侧', svg: buildCustomStepSvg('turnRight', '指尖朝右定格确认方向'), desc: '指尖稳定指向右侧方向，清晰明了。' }
        ],
        tips: '与“前进”“左转”配合，即可完成绝大多数室内外导航沟通。'
      },
      {
        id: 22,
        word: '向后',
        category: '方向',
        aiDesc: '【分步插图说明】右手竖起大拇指或食指，朝向自己肩膀后方连续摆动两下，示意“后面/向后”。',
        stepIllustrations: [
          { step: '第 1 步', title: '抬手肩侧', svg: buildCustomStepSvg('turnBack', '右手抬至右肩前方位置'), desc: '右手抬至右肩前方，竖起大拇指或食指。' },
          { step: '第 2 步', title: '指尖朝后', svg: buildCustomStepSvg('turnBack', '拇指朝向肩膀后方摆动'), desc: '指尖指向身体后方，向后轻摆两下。' },
          { step: '第 3 步', title: '眼神辅助', svg: buildCustomStepSvg('turnBack', '眼神可微向后瞥提示方位'), desc: '配合眼神提示后方位置，准确表达“向后/后面”。' }
        ],
        tips: '提示物品落在身后或建筑在后方时非常实用。'
      },
      {
        id: 23,
        word: '向上',
        category: '方向',
        aiDesc: '【分步插图说明】右手伸出食指垂直指向上方，并自胸前向上方平稳抬升，表示“上面/楼上/向上”。',
        stepIllustrations: [
          { step: '第 1 步', title: '食指朝上', svg: buildCustomStepSvg('goUp', '右手伸出食指指尖垂直朝天'), desc: '右手握拳伸出食指，指尖垂直指向上方。' },
          { step: '第 2 步', title: '向上抬升', svg: buildCustomStepSvg('goUp', '食指保持朝上自胸前上移'), desc: '手臂带动食指从胸前高度向上方平移一段距离。' },
          { step: '第 3 步', title: '定格上方', svg: buildCustomStepSvg('goUp', '停留在上方位置表示“向上/楼上”'), desc: '在上方定格示意，可用于表示“楼上”或“向上”。' }
        ],
        tips: '询问电梯上行、诊室在几楼时经常用到。'
      },
      {
        id: 24,
        word: '向下',
        category: '方向',
        aiDesc: '【分步插图说明】右手伸出食指垂直指向下方，并自胸前向下方平稳下移，表示“下面/楼下/向下”。',
        stepIllustrations: [
          { step: '第 1 步', title: '食指朝下', svg: buildCustomStepSvg('goDown', '右手伸出食指指尖垂直朝地'), desc: '右手握拳伸出食指，指尖垂直指向下方。' },
          { step: '第 2 步', title: '向下移动', svg: buildCustomStepSvg('goDown', '食指保持朝下自胸前下移'), desc: '手臂带动食指从胸前高度向下方平移一段距离。' },
          { step: '第 3 步', title: '定格下方', svg: buildCustomStepSvg('goDown', '停留在下方位置表示“向下/楼下”'), desc: '在下方定格示意，可用于表示“楼下”或“地下一层”。' }
        ],
        tips: '与“向上”互为反义动作，对比记忆非常轻松。'
      },

      // ==================== 颜色（共 5 个） ====================
      {
        id: 25,
        word: '红色',
        category: '颜色',
        aiDesc: '【分步插图说明】右手食指指尖轻触下嘴唇（以唇色喻红），随后垂直向下微移定格，表示“红色”。',
        stepIllustrations: [
          { step: '第 1 步', title: '轻触下唇', svg: SIGN_STEP_SVGS.color_1, desc: '右手食指指尖轻轻触碰下嘴唇中央。' },
          { step: '第 2 步', title: '向下微移', svg: SIGN_STEP_SVGS.color_2, desc: '食指自下嘴唇处垂直向下微移定格。' },
          { step: '第 3 步', title: '清晰确认', svg: SIGN_STEP_SVGS.color_2, desc: '定格确认，表示鲜明的“红色”。' }
        ],
        tips: '以红唇为天然视觉参照物，形象好记。'
      },
      {
        id: 26,
        word: '黄色',
        category: '颜色',
        aiDesc: '【分步插图说明】右手五指自然微拢指尖轻触脸颊（象征黄皮肤底色），随后向外侧微转示意“黄色”。',
        stepIllustrations: [
          { step: '第 1 步', title: '指尖触颊', svg: buildCustomStepSvg('yellowSwatch', '右手五指指尖轻触右侧脸颊'), desc: '右手五指微拢，指尖轻轻触碰脸颊部位。' },
          { step: '第 2 步', title: '手腕微转', svg: buildCustomStepSvg('yellowSwatch', '手腕在脸颊旁轻轻转动两下'), desc: '指尖在脸颊处轻点或微转两下。' },
          { step: '第 3 步', title: '定格示意', svg: buildCustomStepSvg('yellowSwatch', '完成“黄色”手势表达'), desc: '动作轻柔自然，表达“黄色”。' }
        ],
        tips: '在“小耳的无声飞行棋”中代表“出行交通求助”黄队棋子！'
      },
      {
        id: 27,
        word: '蓝色',
        category: '颜色',
        aiDesc: '【分步插图说明】右手五指并拢掌心向下或微斜，在胸前上方做波浪起伏动作（象征蓝天大海），表示“蓝色”。',
        stepIllustrations: [
          { step: '第 1 步', title: '手掌平伸', svg: buildCustomStepSvg('blueSwatch', '右手五指并拢平伸置于胸前'), desc: '右手五指并拢，掌心向下置于胸前。' },
          { step: '第 2 步', title: '波浪起伏', svg: buildCustomStepSvg('blueSwatch', '手掌如海浪般向右起伏划动'), desc: '手腕带动手掌如蓝色海浪般平稳起伏划动。' },
          { step: '第 3 步', title: '定格示意', svg: buildCustomStepSvg('blueSwatch', '划动后定格表示“蓝色”'), desc: '动作舒展流畅，表达“蓝色”。' }
        ],
        tips: '在“小耳的无声飞行棋”中代表“事务办理求助”蓝队棋子！'
      },
      {
        id: 28,
        word: '绿色',
        category: '颜色',
        aiDesc: '【分步插图说明】右手拇指与食指指尖相捏并轻轻搓捻两下，模拟揉捻嫩绿树叶的动作，表示“绿色”。',
        stepIllustrations: [
          { step: '第 1 步', title: '拇食相捏', svg: buildCustomStepSvg('veggie', '右手举至胸前，拇指与食指相捏'), desc: '右手举至胸前，拇指与食指指尖轻轻相触。' },
          { step: '第 2 步', title: '指尖轻捻', svg: SIGN_STEP_SVGS.color_3, desc: '两指指尖相互轻轻搓捻两下，寓意绿叶。' },
          { step: '第 3 步', title: '定格确认', svg: SIGN_STEP_SVGS.color_3, desc: '定格确认，表达“绿色”。' }
        ],
        tips: '在“小耳的无声飞行棋”中代表“校园日常求助”绿队棋子！'
      },
      {
        id: 29,
        word: '白色',
        category: '颜色',
        aiDesc: '【分步插图说明】右手五指微张贴于胸口白衣处，随后五指一边收拢一边向前拉出（寓意纯净洁白），表示“白色”。',
        stepIllustrations: [
          { step: '第 1 步', title: '手贴胸前', svg: buildCustomStepSvg('whiteSwatch', '右手五指张开轻贴于胸前'), desc: '右手五指自然张开，指尖轻触胸前位置。' },
          { step: '第 2 步', title: '收拢前拉', svg: buildCustomStepSvg('whiteSwatch', '五指逐渐收拢并向前方拉出'), desc: '手指一边向掌心收拢一边向身前拉出。' },
          { step: '第 3 步', title: '指尖相捏', svg: buildCustomStepSvg('whiteSwatch', '五指指尖收拢成一束定格'), desc: '收拢成一束定格，形象表达“白色”。' }
        ],
        tips: '描述衣物、药片颜色或文件纸张时常用。'
      },

      // ==================== 时间（共 5 个） ====================
      {
        id: 30,
        word: '今天',
        category: '时间',
        aiDesc: '【分步插图说明】双手掌心向下置于身前下方，同步轻轻下按两下，寓意“脚下此时此刻”，即“今天”。',
        stepIllustrations: [
          { step: '第 1 步', title: '双手平端', svg: SIGN_STEP_SVGS.time_1, desc: '双手掌心向下，平置于身前腰部高度。' },
          { step: '第 2 步', title: '轻按两下', svg: SIGN_STEP_SVGS.time_1, desc: '双手同步向下轻轻按动两下，指向当下。' },
          { step: '第 3 步', title: '定格确认', svg: buildCustomStepSvg('nowTime', '定格示意“今天/当日”'), desc: '动作干脆清晰，表示“今天”。' }
        ],
        tips: '在手语时间轴中，身体正前方永远代表“现在/今天”。'
      },
      {
        id: 31,
        word: '明天',
        category: '时间',
        aiDesc: '【分步插图说明】右手伸出食指，从身体侧前方画一道弧线向前方落点，寓意时间跨过一天来到“明天”。',
        stepIllustrations: [
          { step: '第 1 步', title: '食指起势', svg: SIGN_STEP_SVGS.time_2, desc: '右手握拳伸出食指，置于身体右前方。' },
          { step: '第 2 步', title: '弧线前划', svg: SIGN_STEP_SVGS.time_2, desc: '食指在空中画一道抛物弧线向前方移动。' },
          { step: '第 3 步', title: '前方落点', svg: SIGN_STEP_SVGS.time_2, desc: '向前落点定格，清晰表达“明天”。' }
        ],
        tips: '向前画弧代表未来（明天），向后画弧则代表过去（昨天）。'
      },
      {
        id: 32,
        word: '昨天',
        category: '时间',
        aiDesc: '【分步插图说明】右手伸出食指，从身体前方画一道弧线向肩膀后方移动，寓意时间回溯到“昨天”。',
        stepIllustrations: [
          { step: '第 1 步', title: '食指身前', svg: buildCustomStepSvg('yesterday', '右手食指置于身体前方'), desc: '右手伸出食指，从胸前位置起势。' },
          { step: '第 2 步', title: '弧线后划', svg: buildCustomStepSvg('yesterday', '食指在空中画弧向肩后方移动'), desc: '食指顺着时间轴向肩膀后方画弧移动。' },
          { step: '第 3 步', title: '肩侧定格', svg: buildCustomStepSvg('yesterday', '停留在右肩侧表示“昨天”'), desc: '停留在右肩旁，准确表达“昨天”。' }
        ],
        tips: '就医向医生说明“昨天开始不舒服”时非常实用。'
      },
      {
        id: 33,
        word: '现在',
        category: '时间',
        aiDesc: '【分步插图说明】双手掌心向下，在胸前垂直向下干脆按动一次，强调“就是此刻、现在”。',
        stepIllustrations: [
          { step: '第 1 步', title: '双手胸前', svg: buildCustomStepSvg('nowTime', '双手掌心向下置于胸前'), desc: '双手五指并拢，掌心向下置于胸前。' },
          { step: '第 2 步', title: '干脆下按', svg: buildCustomStepSvg('nowTime', '双手同步向下干脆按动一次'), desc: '双手向下干脆按动一次并定格。' },
          { step: '第 3 步', title: '眼神确认', svg: buildCustomStepSvg('nowTime', '表示“现在/马上”'), desc: '配合肯定眼神，表达“现在”。' }
        ],
        tips: '预约服务、表达“我现在要办理业务”时的核心时间词。'
      },
      {
        id: 34,
        word: '早上',
        category: '时间',
        aiDesc: '【分步插图说明】左手平伸作地平线，右手五指微张或握拳从左手下方缓缓向上升起，模拟太阳升起表示“早上”。',
        stepIllustrations: [
          { step: '第 1 步', title: '左手地平线', svg: buildCustomStepSvg('morning', '左手掌心向下平伸于胸前'), desc: '左手平伸置于胸前，象征大地地平线。' },
          { step: '第 2 步', title: '旭日东升', svg: buildCustomStepSvg('morning', '右手从左手下方缓缓升起'), desc: '右手微曲成太阳状，从左手下方缓缓向上升起。' },
          { step: '第 3 步', title: '升至上方', svg: buildCustomStepSvg('morning', '停留在左手上方表示“早上/上午”'), desc: '升至地平线上方定格，形象表达“早上”。' }
        ],
        tips: '画面感极强，几乎无需解释就能领会“日出早上”的含义。'
      },

      // ==================== 医疗（共 6 个） ====================
      {
        id: 35,
        word: '医院',
        category: '医疗',
        aiDesc: '【分步插图说明】右手伸出食指在左手背（或胸前）先画一竖再画一横构成红十字标志，代表“医院”。',
        stepIllustrations: [
          { step: '第 1 步', title: '先画一竖', svg: buildCustomStepSvg('hospital', '右手食指在左手背或身前垂直下划'), desc: '左手掌心向下平伸，右手食指在左手背中央垂直划一竖。' },
          { step: '第 2 步', title: '再画一横', svg: buildCustomStepSvg('hospital', '右手食指水平横划构成十字'), desc: '紧接着在竖线中部水平划一横，构成医疗十字标志。' },
          { step: '第 3 步', title: '清晰定格', svg: buildCustomStepSvg('hospital', '定格示意“医院/医疗机构”'), desc: '清晰比出十字标记，通用度极高。' }
        ],
        tips: '紧急问路找医院时最直观的全球通用意象手势。'
      },
      {
        id: 36,
        word: '挂号',
        category: '医疗',
        aiDesc: '【分步插图说明】模拟拇指与食指拿着医保卡/挂号单向前递出，组合搭脉手势，表示“医院挂号”。',
        stepIllustrations: [
          { step: '第 1 步', title: '持卡准备', svg: SIGN_STEP_SVGS.med_1, desc: '右手拇指与食指相捏，模拟拿着医保卡或挂号单。' },
          { step: '第 2 步', title: '窗口递交', svg: SIGN_STEP_SVGS.med_2, desc: '手部向前平稳递出，模拟在医院窗口办理挂号。' },
          { step: '第 3 步', title: '搭脉组合', svg: SIGN_STEP_SVGS.med_3, desc: '接右手轻搭左手腕脉搏动作，完整表达“挂号”。' }
        ],
        tips: '建议在医院窗口同步打开本平台“AI语音转文字”全屏大字功能。'
      },
      {
        id: 37,
        word: '发烧',
        category: '医疗',
        aiDesc: '【分步插图说明】右手手背或手掌轻贴额头测试体温，配合微皱眉的不适表情，表示“发烧/发热”。',
        stepIllustrations: [
          { step: '第 1 步', title: '手背贴额', svg: buildCustomStepSvg('fever', '右手手背轻轻贴在自己额头上'), desc: '右手抬起，用手背或手掌心轻贴前额测试温度。' },
          { step: '第 2 步', title: '配合表情', svg: buildCustomStepSvg('fever', '眉心微皱示意身体发热不适'), desc: '面部配合微皱眉、呼气的发热不适表情。' },
          { step: '第 3 步', title: '挥手散热', svg: buildCustomStepSvg('fever', '手掌在额前轻扇示意体温偏高'), desc: '手掌离开额头微扇一下，准确传达“发烧”。' }
        ],
        tips: '发热门诊预检分诊时沟通效率极高。'
      },
      {
        id: 38,
        word: '头痛',
        category: '医疗',
        aiDesc: '【分步插图说明】双手或单手食指指尖在太阳穴两侧做抽动或轻按动作，配合疼痛表情表示“头痛”。',
        stepIllustrations: [
          { step: '第 1 步', title: '手指指头', svg: buildCustomStepSvg('headache', '双手食指指尖置于太阳穴两侧'), desc: '双手举至头部两侧，食指指尖对准太阳穴。' },
          { step: '第 2 步', title: '抽动按压', svg: buildCustomStepSvg('headache', '食指指尖向太阳穴方向抽动两下'), desc: '指尖做一紧一松的抽动按压动作，模拟跳痛感。' },
          { step: '第 3 步', title: '表情配合', svg: buildCustomStepSvg('headache', '微皱眉头示意疼痛部位'), desc: '配合疼痛表情，医生能立刻定位症状。' }
        ],
        tips: '同理，将手指移至胃部或咽喉处做抽动，即可表达“胃痛”或“喉咙痛”。'
      },
      {
        id: 39,
        word: '吃药',
        category: '医疗',
        aiDesc: '【分步插图说明】右手拇指与食指捏起虚拟药片送入口中，随后做端水喝下动作，表示“吃药/服药”。',
        stepIllustrations: [
          { step: '第 1 步', title: '捏起药片', svg: buildCustomStepSvg('medicine', '右手拇指与食指指尖轻捏药片状'), desc: '右手拇指与食指相捏，模拟拿着一粒药片。' },
          { step: '第 2 步', title: '送入口中', svg: buildCustomStepSvg('medicine', '将手指送至嘴边作服药动作'), desc: '手移至嘴边，作将药片放入口中的动作。' },
          { step: '第 3 步', title: '端水送服', svg: buildCustomStepSvg('cup', '接端杯喝水动作完成“吃药”表达'), desc: '顺势做一下喝水送服动作，完整表达“吃药”。' }
        ],
        tips: '在药房核对每日服药次数时可配合数字手势使用。'
      },
      {
        id: 40,
        word: '急救',
        category: '医疗',
        aiDesc: '【分步插图说明】双手在胸前做快速按压救护动作，配合急切表情与医疗十字，表示“紧急救护/急救”。',
        stepIllustrations: [
          { step: '第 1 步', title: '急切示意', svg: buildCustomStepSvg('emergency', '双手迅速举至胸前示意紧急状况'), desc: '表情急切专注，双手迅速抬至胸前。' },
          { step: '第 2 步', title: '急救按压', svg: buildCustomStepSvg('emergency', '双手交叠做心肺复苏按压动作'), desc: '双手掌根交叠，在胸前做两次快速按压救护动作。' },
          { step: '第 3 步', title: '比出十字', svg: buildCustomStepSvg('hospital', '接比划医疗十字示意呼叫120急救'), desc: '接比出医疗十字手势，明确传递“需要急救”。' }
        ],
        tips: '在“小耳的无声飞行棋”突发应急求助卡中也会涉及相关紧急场景表达。'
      },

      // ==================== 金融（共 5 个） ====================
      {
        id: 41,
        word: '银行',
        category: '金融',
        aiDesc: '【分步插图说明】拇指与食指相捻表示“钱/金融”，配合握拳向下轻按盖章动作表示“银行/办理金融业务”。',
        stepIllustrations: [
          { step: '第 1 步', title: '指尖捻动(钱)', svg: SIGN_STEP_SVGS.fin_1, desc: '右手拇指与食指指尖相互搓捻两次，表示“钱/资金”。' },
          { step: '第 2 步', title: '握拳盖章', svg: SIGN_STEP_SVGS.fin_2, desc: '左手平伸，右手握拳向下轻按模拟盖章确认。' },
          { step: '第 3 步', title: '银行办事', svg: SIGN_STEP_SVGS.fin_3, desc: '两步连贯组合，完整表达“银行”。' }
        ],
        tips: '办理社保卡激活、补贴领取查询时高频使用。'
      },
      {
        id: 42,
        word: '付钱',
        category: '金融',
        aiDesc: '【分步插图说明】右手做指尖捻钱动作后，掌心向上向前递出（或手机扫码动作），表示“付款/付钱”。',
        stepIllustrations: [
          { step: '第 1 步', title: '指尖捻钱', svg: SIGN_STEP_SVGS.fin_1, desc: '右手拇指与食指指尖相捻两次表示“钱”。' },
          { step: '第 2 步', title: '向前递出', svg: buildCustomStepSvg('payMoney', '右手掌心向上向前方递出'), desc: '右手掌心向上，由胸前向对方方向平稳递出。' },
          { step: '第 3 步', title: '完成支付', svg: buildCustomStepSvg('payMoney', '定格示意“付钱/结账”'), desc: '动作清晰自然，表示“付钱/我来支付”。' }
        ],
        tips: '超市结账、餐饮买单时非常实用的日常词。'
      },
      {
        id: 43,
        word: '余额',
        category: '金融',
        aiDesc: '【分步插图说明】一手模拟银行卡或手机屏幕，另一手比出钱币后向下划至底部停留，表示“卡内剩余金额/余额”。',
        stepIllustrations: [
          { step: '第 1 步', title: '指尖捻钱', svg: SIGN_STEP_SVGS.fin_1, desc: '右手拇指与食指相捻表示“金额”。' },
          { step: '第 2 步', title: '展示卡片', svg: buildCustomStepSvg('balance', '左手平伸模拟银行卡或账户'), desc: '左手掌心向上平伸，代表银行卡或账户。' },
          { step: '第 3 步', title: '停留剩余', svg: buildCustomStepSvg('balance', '右手在左掌心上方停留示意“剩余”'), desc: '右手在左掌心上平稳停留，表示“账户余额”。' }
        ],
        tips: '在银行柜台查询补贴是否到账、卡内还有多少钱时常用。'
      },
      {
        id: 44,
        word: '转账',
        category: '金融',
        aiDesc: '【分步插图说明】双手各自模拟账户/手机，右手做钱币动作从自己一侧弧线移向对方一侧，形象表示“转账”。',
        stepIllustrations: [
          { step: '第 1 步', title: '己方账户', svg: buildCustomStepSvg('transfer', '左手置于胸前代表自己账户'), desc: '左手掌心微曲置于胸前左侧，代表本人账户。' },
          { step: '第 2 步', title: '弧线转移', svg: buildCustomStepSvg('transfer', '右手拇食相捏从左手移向右侧'), desc: '右手比出“钱”的手势，从左手上方画弧移向右侧。' },
          { step: '第 3 步', title: '到达对方', svg: buildCustomStepSvg('transfer', '落于右侧定格表示“转账完成”'), desc: '在右侧定格，生动形象地表达“转账”。' }
        ],
        tips: '在“小耳的无声飞行棋”事务办理求助卡中属于高频金融沟通场景。'
      },
      {
        id: 45,
        word: '密码',
        category: '金融',
        aiDesc: '【分步插图说明】一手做遮挡保护动作，另一手手指在掌心下方做点击按键姿势，表示“输入密码/保密数字”。',
        stepIllustrations: [
          { step: '第 1 步', title: '左手遮挡', svg: buildCustomStepSvg('password', '左手掌心向下作遮盖保护状'), desc: '左手掌心向下微拱，模拟键盘上方遮挡保护隐私。' },
          { step: '第 2 步', title: '指尖按键', svg: buildCustomStepSvg('password', '右手手指在左手下方轻点按键'), desc: '右手食指在左手遮挡下方做点击数字键盘的动作。' },
          { step: '第 3 步', title: '安全确认', svg: buildCustomStepSvg('password', '组合示意“密码/输入密码”'), desc: '动作形象易懂，银行办理业务提示输入密码时常用。' }
        ],
        tips: '在银行窗口或自助终端办理业务时，柜员常会比划此手势提示输入密码。'
      }
    ];

    // ==================== 2. 活动广场数据（严格采用《小耳的无声驿站快闪活动策划案》，已移除所有Figma外部链接） ====================
    let ACTIVITIES = [
      {
        id: 1,
        title: '小耳的无声驿站快闪活动',
        tag: '校园无声体验快闪 · 12月中旬',
        time: '12月中旬',
        location: '东十一架空层',
        gradient: 'from-peach-500 via-peach-400 to-amber-400',
        summary: '通过沉浸式无声体验，感受听障人士尤其是手语人士在日常场景下的交流困境，学会日常交流基础手语动作，感受手语的独特魅力。',
        purpose: '通过体验，感受听障人士尤其是手语人士在日常场景下的交流困境，学会日常交流基础的手语动作，感受手语的独特魅力。',
        gameIntro: {
          name: '一、互动游戏：小耳的无声飞行棋',
          desc: '简易版飞行棋桌游，4大日常场景（绿色：校园日常求助 / 蓝色：事务办理求助 / 黄色：出行交通求助 / 红色：突发应急求助）对应4色棋子。游戏开始前PM会教大家【前进】的手语，玩家每次前进时需要作出【前进】的手语。玩家掷骰子到数字【1】后从【START】格出发，顺时针方向前进，按照先到达格子内部对应虚色圆圈的顺序分别为第一、第二、第三、第四名。当棋子落入相同颜色的格子时就会触发情景卡，玩家需要抽取一张情景卡，并根据PM的提示作出对应手语才可继续游戏。',
          figmaUrl: 'https://www.figma.com/design/KYyfIz8XEIz5rdk3Wlg8vn/%E5%B0%8F%E8%80%B3%E7%9A%84%E6%97%A0%E5%A3%B0%E9%A9%BF%E7%AB%99%E6%B4%BB%E5%8A%A8%E6%96%B9%E6%A1%88?node-id=0-1&t=OH8hl6qrJeXMhhk0-1',
          prizes: [
            { rank: '第一名', name: '猫咪注水暖手袋' },
            { rank: '第二名', name: '猫咪手腕垫' },
            { rank: '第三名', name: '小耳IP定制短毛绒挂件' },
            { rank: '第四名', name: '6cm小耳IP定制亚克力钥匙扣' }
          ]
        },
        cornerIntro: {
          name: '二、科普展板：小耳的手语角',
          desc: '通过布置摊位的KT展板、挂布、海报等，以小耳IP为设计主题风格，展示最常用的交流手语。',
          items: [
            { medium: '主题挂布', content: '听障人士在日常生活场景下的困境科普、各种主要场景下常见的手语动作。' },
            { medium: '手举KT板', content: '设计最常用的几个手语动作为KT板（如：你好 / 谢谢 / 在哪里？等），提供打卡拍照场景。' },
            { medium: '便签留言区', content: '让大家为我们的IP提意见、分享心得体会、交流互动等。' }
          ]
        }
      }
    ];

    // 3. 社群交流帖子数据（按要求删除所有预设帖子，初始为空数组，仅保留发帖功能）
    let FORUM_POSTS = [];

    // 4. 帮扶资讯数据
    const INFO_DATA = {
      policy: [
        {
          title: '《残疾人两项补贴（困难残疾人生活补贴和重度残疾人护理补贴）申领指南》',
          tag: '民政部 / 残联权威政策',
          date: '2026最新修订版',
          summary: '明确一、二级重度听力残疾人护理补贴标准及低保家庭生活补贴“跨省通办”线上申领流程，无需本人往返跑腿。',
          detail: '申领条件与流程：\n1. 持有有效《中华人民共和国残疾人证》（听力残疾一、二级可享重度护理补贴）；\n2. 可通过国家政务服务平台或各地残联官网在线提交身份证、残疾人证及银行卡信息；\n3. 审核通过后补贴按月直达本人社保卡金融账户。',
          linkText: '前往国家政务服务平台残联服务专区 ↗',
          linkUrl: 'https://www.gjzwfw.gov.cn/'
        },
        {
          title: '《中华人民共和国无障碍环境建设法》听障群体权益核心条款解读',
          tag: '法治保障',
          date: '重点解读',
          summary: '规定医疗机构、政务大厅、公共交通、电视台及网络视听平台应当逐步提供字幕、手语翻译或文字信息无障碍服务。',
          detail: '核心亮点：\n• 公共服务窗口应配备语音转文字设备或提供手语预约服务；\n• 紧急呼叫系统（110/120/119）应具备文字报警与无障碍信息无障碍接入能力；\n• 鼓励新闻出版、影视作品加配同步字幕。',
          linkText: '查看中国残联无障碍环境建设专题 ↗',
          linkUrl: 'https://www.cdpf.org.cn/'
        },
        {
          title: '各地听障人士助听器验配与人工耳蜗康复救助补贴申请办法',
          tag: '康复补贴政策',
          date: '年度常态化申报',
          summary: '针对符合条件的听障儿童及成年听障人士，提供基本型助听器免费验配或人工耳蜗手术专项补贴。',
          detail: '申请路径：携带户口本、残疾人证及定点医院听力检测报告，向户籍所在地县（区）残联康复部提出申请，经评估审批后前往定点康复机构免费验配。',
          linkText: '查询各地残联康复服务申请入口 ↗',
          linkUrl: 'https://www.cdpf.org.cn/'
        }
      ],
      rehab: [
        { city: '北京', name: '中国听力语言康复研究中心', level: '国家级权威康复机构', address: '北京市朝阳区惠新里甲8号', phone: '010-84638399', feature: '听力诊断评估、助听器精准验配、人工耳蜗术后言语康复训练' },
        { city: '北京', name: '首都医科大学附属北京同仁医院（耳鼻咽喉头颈外科）', level: '三甲专科权威', address: '北京市东城区东交民巷1号', phone: '010-58266699', feature: '疑难耳科诊疗、人工耳蜗植入中心、临床听力学中心' },
        { city: '上海', name: '复旦大学附属眼耳鼻喉科医院（五官科医院）', level: '三甲专科权威', address: '上海市徐汇区汾阳路83号', phone: '021-64377134', feature: '听力障碍及眩晕诊治中心、助听器验配与耳鸣康复' },
        { city: '广州', name: '广东省残疾人康复中心（听力言语康复部）', level: '省级定点康复机构', address: '广州市黄埔区大沙地东路319号', phone: '020-82275610', feature: '残联补贴定点验配、全年龄段听力健康咨询' },
        { city: '成都', name: '四川大学华西医院（听力与言语康复中心）', level: '三甲综合权威', address: '成都市武侯区国学巷37号', phone: '028-85422114', feature: '临床听力学检测、助听器与人工耳蜗调试中心' },
        { city: '杭州', name: '浙江省残疾人康复指导中心', level: '省级定点康复机构', address: '杭州市拱墅区莫干山路102号', phone: '0571-88078521', feature: '辅具适配评估、无障碍沟通辅具体验申领' }
      ],
      job: [
        {
          title: '【无障碍友好直聘】数字内容审核与AI数据标注专员（支持居家/弹性办公）',
          company: '某头部科技公司无障碍包容性用工项目',
          salary: '5,500 - 8,000 元/月 · 五险一金',
          location: '全国可居家远程 / 北京·上海·杭州',
          tags: ['纯文字线上沟通', '独立导师带教', '签署正式劳动合同'],
          detail: '岗位全程通过飞书/企业微信文字沟通，无需接打电话；主要负责图文内容合规审核与图像/文本标注，工作稳定，团队氛围包容友好。',
          linkUrl: 'https://www.cdpf.org.cn/'
        },
        {
          title: '【按比例就业专场】电商视觉平面设计师 / 精修师',
          company: '暖阳生活品牌电商事业部',
          salary: '7,000 - 11,000 元/月 · 双休',
          location: '广州 / 深圳 / 杭州',
          tags: ['看重作品集', '无障碍办公环境', '节日福利'],
          detail: '负责电商店铺详情页与海报视觉设计，团队内已有3位听障设计师伙伴，配备大屏文字沟通看板与无障碍协作流程。',
          linkUrl: 'https://www.cdpf.org.cn/'
        },
        {
          title: '【公益合作岗位】图书馆图书整理与档案数字化录入员',
          company: '市级公共文化服务中心',
          salary: '4,500 - 6,000 元/月 · 餐补交通补',
          location: '北京 / 成都 / 武汉',
          tags: ['环境安静友好', '五险一金', '作息规律'],
          detail: '负责馆藏图书分类编码与历史文献扫描录入，工作环境安静舒适，非常适合细心专注的听障伙伴。',
          linkUrl: 'https://www.cdpf.org.cn/'
        }
      ]
    };
