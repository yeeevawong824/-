# 听见彼此 · 听障群体一站式无障碍帮扶平台

由单文件 HTML demo 改造而成的完整静态网站项目，前端部署在 **GitHub Pages**，数据存储在 **Supabase**（免费额度足够个人/公益项目使用），并提供独立的管理后台查看用户提交的信息。

## 项目结构

```
tingjian-bici/
├── index.html          # 网站首页（主页面）
├── admin.html          # 管理后台（需管理员登录）
├── css/
│   ├── styles.css      # 网站样式（从原单文件抽离）
│   └── admin.css       # 后台样式
├── js/
│   ├── config.js       # ⭐ 你要填写的 Supabase 配置
│   ├── supabase.js     # 数据库访问层（封装 7 处提交 + 后台读写）
│   ├── data.js         # 静态数据（手语词典 45 词 / 活动 / 帮扶资讯）
│   ├── app.js          # 网站交互逻辑
│   └── admin.js        # 后台逻辑
└── sql/
    └── schema.sql      # ⭐ 建表 + 权限策略脚本
```

## 数据库设计（7 张表）

| 表 | 存什么 | 谁能看 |
|---|---|---|
| `contact_messages` | 联系我们留言 | 仅管理员 |
| `activity_signups` | 活动报名 | 仅管理员 |
| `volunteer_applications` | 志愿者报名 | 仅管理员 |
| `job_applications` | 求职投递 | 仅管理员 |
| `activities` | 用户发布的活动 | 所有人（公开展示） |
| `forum_posts` | 社群帖子 | 所有人（公开展示） |
| `forum_replies` | 帖子回复 | 所有人（公开展示） |

> 隐私表通过 Supabase 行级安全（RLS）限制：访客只能**提交**（INSERT），不能**查看**（SELECT）；只有登录的管理员能查看。公开表则允许所有人查看，以便社群内容正常展示。

## 快速开始（4 步）

### 第 1 步：创建 Supabase 项目

1. 打开 https://supabase.com ，注册并 **New project**（免费）。
2. 进入项目后，左侧菜单 **SQL Editor** → **New query** → 粘贴 `sql/schema.sql` 全部内容 → 点击 **Run**。
   - 看到 `Success. No rows returned` 即表示 7 张表和权限策略创建成功。

### 第 2 步：创建管理员账号

1. 左侧 **Authentication** → **Providers** → 确认 **Email** 已开启。
2. **Authentication** → 关闭 **Allow new users to sign up**（禁止公众注册，防止他人登录后台）。
3. **Authentication** → **Users** → **Add user** → 填入邮箱和密码，创建你的管理员账号（勾选 Auto Confirm）。
4. 记下这个邮箱和密码，用于登录 `admin.html`。

### 第 3 步：填写配置

打开 `js/config.js`，把两个占位符替换成你项目的真实值（在 **Project Settings → API** 页面获取）：

```js
window.APP_CONFIG = {
  SUPABASE_URL: 'https://你的项目ID.supabase.co',
  SUPABASE_ANON_KEY: '你的 anon public key'
};
```

> `anon key` 是允许公开的前端密钥，放在前端是安全的——真正的数据保护由第 1 步的 RLS 策略完成。**不要把 service_role key 填到这里。**

### 第 4 步：部署到 GitHub Pages

1. 在 GitHub 新建一个仓库（例如 `tingjian-bici`），把本目录所有文件上传。
2. 仓库 **Settings → Pages → Source** 选择 `main` 分支 / `root` 目录，保存。
3. 等待几分钟后，访问 `https://你的用户名.github.io/tingjian-bici/` 即可打开网站。
4. 后台地址：`https://你的用户名.github.io/tingjian-bici/admin.html`。

## 验证是否成功

1. 打开网站首页，在「联系我们」提交一条留言 → 应弹出「留言已收到」提示。
2. 打开 `admin.html`，用第 2 步创建的账号登录 → 在「联系留言」标签下应能看到刚才提交的留言。
3. 后台支持按状态筛选、搜索、标记已处理、删除、导出 CSV。

## 常见问题

- **提交后提示"数据库未配置/发布失败"**：检查 `js/config.js` 是否已填好，以及 `sql/schema.sql` 是否已执行。
- **后台能看到数据、但访客提交报错**：确认 RLS 的 `anon_insert_*` 策略已创建（schema.sql 里包含）。
- **后台登录报 "Invalid login credentials"**：确认管理员账号已创建且勾选了 Auto Confirm。
- **在本地直接双击 HTML 打开**：CSS/JS 相对路径可用，但 Supabase 要求在 http(s) 环境下运行，建议用本地服务器（如 VS Code Live Server）预览，或部署到 GitHub Pages 后测试。
- **注意**：`tools` 中的 AI 语音转文字与摄像头手语识别依赖浏览器权限和第三方模型接口，属于增强演示功能，不影响表单数据入库。

## 隐私提醒

本项目会收集用户填写的姓名、微信/邮箱、留言等内容，请在正式上线前：
- 在网站合适位置补充《隐私政策》说明数据用途；
- 仅收集必要信息，妥善保管管理员账号；
- 遵守相关法律法规（如《个人信息保护法》）。
