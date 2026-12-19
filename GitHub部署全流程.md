# GitHub 部署全流程指南（手把手版）

这份文档把"从零到上线"的每一步都写清楚了。项目目录 `tingjian-bici/` 已经帮你初始化好了 Git 仓库，你从第 2 步开始照做即可。

---

## 先分清几个词（很重要，很多人在这里绕晕）

| 词 | 英文 | 意思 |
|---|---|---|
| 仓库 | Repository / Repo | 放在 GitHub 上的项目文件夹 |
| 推送 / 上传 | **push** | 把**本地**的代码传到 **GitHub**（你要做的就是这个） |
| 拉取 / 下载 | **pull** / clone | 把 **GitHub** 上的代码拿到**本地**（换电脑、或别人下载时用） |
| 提交 | commit | 在本地保存一个"版本快照" |
| 分支 | branch | 代码的版本线，我们用 `main` |

> 你现在的情况是：代码已经在本地了，要**上传**到 GitHub，所以主要用 **push**。文档最后也写了以后换电脑怎么 **pull**。

---

## 第 1 步：准备工作（上线前必做，否则表单不能用）

### 1.1 填好数据库配置

打开 `js/config.js`，把两个占位符换成你 Supabase 项目的真实值：

```js
window.APP_CONFIG = {
  SUPABASE_URL: 'https://你的项目ID.supabase.co',
  SUPABASE_ANON_KEY: '你的 anon public key'
};
```

- 获取位置：Supabase 项目 → 左侧 **Project Settings → API**
- 没建 Supabase 项目？先按 `README.md` 的第 1、2 步建项目、执行 `sql/schema.sql`、创建管理员账号。

### 1.2 安装 Git 并配置身份

- 检查是否已装：`git --version`（你的电脑已装，显示 2.55.0）。
- 配置你的名字和邮箱（**只做一次**，换成你自己的）：

```bash
git config --global user.name "你的GitHub用户名"
git config --global user.email "你的GitHub注册邮箱"
```

> 邮箱建议用 GitHub 账号邮箱，这样提交记录会正确关联到你的账号。

---

## 第 2 步：在 GitHub 网页上创建远程仓库

1. 打开 https://github.com 并登录（没有账号先注册，免费）。
2. 点右上角 **`+`** → **New repository**。
3. 填写：
   - **Repository name**：填 `tingjian-bici`（或你喜欢的名字，记下来后面要用）。
   - **Description**：可填"听见彼此 · 听障群体无障碍帮扶平台"。
   - **Public / Private**：选 **Public**（GitHub Pages 免费版要求公开仓库；Private 需付费套餐才能开 Pages）。
   - **⚠️ 不要勾选** "Add a README file"、".gitignore"、"license" —— 保持仓库为空，否则本地推送会冲突。
4. 点 **Create repository**。
5. 创建后会看到一段 **"…or push an existing repository from the command line"** 的提示，先不用管，回到你电脑。

---

## 第 3 步：把本地代码上传到 GitHub

这里有两种方式，**任选其一**。推荐方式 A（命令行），因为以后更新方便。

### 方式 A：Git 命令行（推荐）

打开 Git Bash（在项目文件夹里右键 → "Git Bash Here"），依次执行：

```bash
# 1. 进入项目目录（如果右键打开的已经是这个目录可跳过）
cd "C:/Users/Yehua Wang/WorkBuddy/2026-12-19-22-32-03/tingjian-bici"

# 2. 本地仓库已经初始化好了，确认一下状态
git status

# 3. 把所有文件加入暂存区
git add .

# 4. 提交（引号里写本次更新的说明）
git commit -m "首次提交：听见彼此网站项目"

# 5. 把分支改名为 main（GitHub 默认分支名）
git branch -M main

# 6. 关联远程仓库（把 你的用户名 和 仓库名 换成你自己的）
git remote add origin https://github.com/你的用户名/tingjian-bici.git

# 7. 推送到 GitHub
git push -u origin main
```

第 7 步会弹出窗口让你输入 GitHub 用户名和密码（或 Personal Access Token，见下方"常见问题"）。成功后刷新 GitHub 仓库页面，就能看到所有文件了。

> **注意事项**
> - 第 6 步的 `git remote add origin ...` **只执行一次**。如果提示 `fatal: remote origin already exists`，说明已经关联过，跳过这步直接 push。
> - 如果第 3 步 `git add .` 没把 `config.js` 加进去，检查 `.gitignore` 是否误写了它（当前配置不会忽略）。

### 方式 B：网页直接上传（最简单，不用命令行）

适合完全不想碰命令行的情况：

1. 在 GitHub 仓库页面点 **Add file → Upload files**。
2. 把 `tingjian-bici/` 里的**所有文件和文件夹**（`index.html`、`admin.html`、`css/`、`js/`、`sql/`、`README.md`、`.gitignore` 等）**全选拖进去**。
   - 注意：拖整个文件夹进去，或把里面的内容都拖进去，保持目录结构（css、js、sql 是子文件夹）。
   - `.gitignore` 是隐藏文件，在文件管理器里打开"显示隐藏文件"才能看到，也要上传。
3. 底部填提交说明，点 **Commit changes**。

> 方式 B 的缺点：以后每次改代码都要重新上传、手动删旧文件，比较麻烦。改得多的话建议用方式 A。

---

## 第 4 步：开启 GitHub Pages（让网站能被访问）

1. 在 GitHub 仓库页面，点上方 **Settings** 标签。
2. 左侧菜单找到 **Pages**（一般在"Code and automation"分组下），点进去。
3. **Build and deployment** 区域：
   - **Source** 选择 **Deploy from a branch**。
   - **Branch** 选择 **`main`** 分支，目录选 **`/ (root)`**。
   - 点 **Save**。
4. 等待 1–3 分钟（首次部署稍慢），刷新页面，顶部会出现绿色提示 **"Your site is live at https://xxx.github.io/tingjian-bici/"**。
5. 打开这个链接就能看到网站了。

### 你的网址

| 内容 | 地址 |
|---|---|
| 网站首页 | `https://你的用户名.github.io/tingjian-bici/` |
| 管理后台 | `https://你的用户名.github.io/tingjian-bici/admin.html` |

> 如果你把仓库命名为 `你的用户名.github.io`（特殊仓库），网址会变成 `https://你的用户名.github.io/`，没有 `/仓库名` 这一段。两种都可以，本指南按普通仓库 `tingjian-bici` 举例。

---

## 第 5 步：验证是否成功

1. 打开网站首页，在「联系我们」提交一条留言 → 弹出"留言已收到"提示。
2. 打开 `admin.html`，用第 1.1 步创建的管理员账号登录 → 「联系留言」标签下能看到刚才的留言。
3. 后台支持：切换 7 张表、状态筛选、关键词搜索、标记已处理、删除、导出 CSV。

如果第 2 步看不到数据，回头检查：`js/config.js` 是否填好、`sql/schema.sql` 是否执行、RLS 策略是否创建。

---

## 第 6 步：以后如何更新网站

### 6.1 推送更新（改了代码后上传）

在项目目录打开 Git Bash：

```bash
git add .
git commit -m "说明这次改了什么"
git push
```

推送后 GitHub Pages 会自动重新部署，等 1–2 分钟刷新网站即可看到更新。

### 6.2 拉取更新（换电脑 / 重新下载项目）

如果你在另一台电脑上，想把 GitHub 上的项目拿下来：

```bash
# 进入你想存放项目的文件夹
cd 你想要的目录

# 克隆整个仓库到本地（这就是"拉取"）
git clone https://github.com/你的用户名/tingjian-bici.git

# 进入项目目录
cd tingjian-bici
```

如果本地已经有仓库，只是想同步GitHub上的最新改动：

```bash
git pull
```

> 记住：**clone** 是第一次下载整个仓库；**pull** 是之后同步更新；**push** 是把本地改动传上去。

---

## 常见问题

**Q：push 时提示 "Authentication failed" / 要输入密码？**
GitHub 从 2021 年起不再用账号密码，要用 **Personal Access Token（个人访问令牌）**：
1. GitHub 右上角头像 → **Settings → Developer settings → Personal access tokens → Tokens (classic)** → **Generate new token**。
2. 勾选 `repo` 权限，生成后**复制保存好**（只显示一次）。
3. 在 push 弹出输入框时，用户名填 GitHub 用户名，密码**粘贴这个 token**。
4. 想免输：Windows 可在"凭据管理器"保存，或用 `git config --global credential.helper manager`。

**Q：push 提示 `fatal: remote origin already exists`？**
说明已关联过远程，跳过 `git remote add origin` 那步，直接 `git push -u origin main`。想改地址用 `git remote set-url origin 新地址`。

**Q：Pages 页面显示 404？**
- 确认仓库是 **Public**。
- 确认 Source 选的是 `main` / `/ (root)`。
- 确认仓库根目录下有 `index.html`（我们的项目有）。
- 首次部署等 1–3 分钟再访问。

**Q：网站能打开，但表单提交失败？**
- `js/config.js` 没填 → 按第 1.1 步填。
- `sql/schema.sql` 没执行 → 去 Supabase 的 SQL Editor 执行。
- 浏览器控制台（F12）看具体报错。

**Q：后台登录报 "Invalid login credentials"？**
确认管理员账号已在 Supabase Authentication → Users 里创建，且勾选了 Auto Confirm。

**Q：本地双击 HTML 预览，样式正常但表单不工作？**
Supabase 要求在 http(s) 环境下运行。用 VS Code 的 Live Server 插件，或部署到 GitHub Pages 后测试。

---

## 上线前最后提醒

本项目会收集用户填写的姓名、微信/邮箱、留言等**个人信息**。正式上线前建议：
- 在网站补充《隐私政策》，说明数据用途与存储方式；
- 妥善保管管理员账号与 Supabase 账号；
- 遵守《个人信息保护法》等相关法规。
