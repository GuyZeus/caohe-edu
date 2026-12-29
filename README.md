# 漕河大学 · Caohe University

一个虚构大学的演示型 Web 应用：**多页官网门户** + **可交互的演示版教务系统**，使用 Vite + React 19 + TypeScript + react-router-dom v7 从零构建，无任何后端依赖。

> **虚构声明**：本站为前端演示项目。校名「漕河大学」、所有人物、新闻、招生与教务数据、联系方式及全部图片均为虚构或 AI 生成，与任何真实机构无关。

## 功能一览

### 官网门户（响应式，桌面 / 平板 / 手机）

| 页面 | 路径 | 内容 |
| --- | --- | --- |
| 首页 | `/` | 主视觉、学校要闻、通知公告、学院速览、招生就业入口、校园生活剪影 |
| 学校概况 | `/about` | 学校简介、关键数据、历史沿革、办学理念 |
| 院系设置 | `/schools` | 9 个学院筛选（按学科门类）、学院卡片 |
| 学院详情 | `/schools/:slug` | 学院介绍、本科专业、师资与科研平台、相关新闻 |
| 招生就业 | `/admissions` | 本科/研究生招生、就业服务、常见问题（FAQ）、招生咨询 |
| 新闻中心 | `/news` | 分类筛选（`?cat=`）+ 关键词搜索（`?q=`）+ 加载更多 |
| 新闻详情 | `/news/:id` | 阅读进度条、正文、相关阅读、上一篇/下一篇 |
| 校园生活 | `/campus` | 学在 / 食在 / 住在 / 动在漕河、校历、新生指南、校园风光画廊（灯箱浏览，支持键盘 ← → / Esc） |
| 404 | 任意未匹配路径 | 友好的页面未找到提示与回首页入口 |

### 演示版教务系统（需登录，状态存于 localStorage）

| 页面 | 路径 | 内容 |
| --- | --- | --- |
| 登录 | `/jwxt/login` | 学号 + 密码表单、显示/隐藏密码、错误提示、演示账号一键填入 |
| 学业概览 | `/jwxt` | 问候语、GPA / 学分 / 本学期已选 / 专业排名统计、课表速览、待办与通知 |
| 选课中心 | `/jwxt/courses` | 31 门课程，支持搜索、按开课单位 / 类别筛选、排序与快捷筛选；筛选条件同步到 URL（`?q=&college=&cat=&quick=&sort=`），刷新或分享链接均可保持；选课 / 退选弹窗确认、时间冲突、名额已满、学分上限（28 学分）校验 |
| 我的课表 | `/jwxt/schedule` | 周次切换（全部 / 1–8 周 / 9–16 周）、周一至周五色块课表、已选课程一览 |
| 成绩查询 | `/jwxt/grades` | 学期筛选、GPA / 加权均分 / 获得学分 / 修读门数统计、成绩明细与绩点换算说明 |
| 个人信息 | `/jwxt/profile` | 学籍信息、培养方案进度、账号说明、快捷入口 |

**演示账号**

- 学号：`2024010101`
- 密码：`caohe1952`

登录后在教务系统的选课变更会写入浏览器 `localStorage`，刷新后保持；清除以下键即可重置为初始状态：

- `caohe.jwxt.session.v1`（登录会话）
- `caohe.jwxt.selected.v1`（已选课程）

## 技术栈

- **Vite 8** + **React 19** + **TypeScript 7**（`strict`，路径别名 `@/* → src/*`）
- **react-router-dom 7**（`createBrowserRouter`，页面级懒加载）
- **oxlint**（`npm run lint`）
- 纯手写 CSS：设计 token + `@layer` 分层（reset / base / components / pages / jwxt / utilities），无 UI 框架

### 现代 Web 实践（参考 Modern Web Guidance）

- 同文档视图过渡（View Transitions）及降级
- 原生 `<dialog>` 与 `@starting-style` 进出场动画（退选确认、图片灯箱）
- 滚动驱动动画（`animation-timeline: scroll()`，带 JS 降级）的阅读进度条
- 容器查询、`text-wrap: balance / pretty`、`content-visibility`、`fetchpriority="high"` 首屏图
- 语义化表格课表、`aria-current` 导航、表单可访问性标注、`aria-live` 提示区域

## 快速开始

环境要求：Node.js 20.19+ 或 22.12+。

```bash
npm install
npm run dev        # 启动开发服务器
npm run build      # 类型检查 + 生产构建（输出到 dist/）
npm run preview    # 预览生产构建
npm run lint       # oxlint 检查
```

## 部署

**在线演示（GitHub Pages）**：https://guyzeus.github.io/caohe-edu/

仓库已配置自动部署：推送到 `main` 分支后，GitHub Actions 会依次执行 `npm ci → lint → build → 发布到 GitHub Pages`（见 `.github/workflows/deploy.yml`）。首次使用前请在仓库 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**（工作流中已带 `enablement: true`，通常会自动开启）。

- **子路径适配**：GitHub Pages 项目页面的地址形如 `https://<user>.github.io/<repo>/`。工作流构建时通过环境变量 `VITE_BASE=/${{ github.event.repository.name }}/` 注入前缀，`vite.config.ts` 的 `base` 与 `src/router.tsx` 的路由 `basename` 会自动跟随。本地验证子路径构建：`VITE_BASE=/caohe-edu/ npm run build`，再用 `VITE_BASE=/caohe-edu/ npm run preview` 打开 `http://localhost:4173/caohe-edu/`。
- **深链接回退**：本项目的 `vite.config.ts` 内置了一个小插件，`npm run build` 时会自动复制 `dist/index.html` 为 `dist/404.html`，因此在 GitHub Pages 上刷新 `/news/xxx` 等深层路由也能由前端路由接管。部署到其他静态托管（Cloudflare Pages、Netlify、Vercel 等）时请配置 SPA fallback 规则（回退到 `index.html`），使用根路径或自定义域名时无需设置 `VITE_BASE`。

## 目录结构

```
├─ public/
│  └─ favicon.svg            # 校徽图标
├─ src/
│  ├─ assets/images/         # 13 张 AI 生成的虚构校园图片
│  ├─ components/
│  │  ├─ ui/                 # AppLink / Logo / Icon / Breadcrumb / PageHero / NewsCard / ScrollProgress / Lightbox 等
│  │  ├─ layout/             # Header / Footer / SiteLayout / RootLayout
│  │  └─ jwxt/               # JwxtLayout / ToastRegion
│  ├─ context/               # 教务状态（登录、已选课程、提示）React Context
│  ├─ data/                  # 静态数据：学校、学院、新闻、招生、校园、课程、成绩、学生
│  ├─ hooks/                 # usePageTitle / useJwxt / useLightDismiss
│  ├─ lib/                   # gpa / schedule / format / a11y / viewTransition 等工具
│  ├─ pages/                 # 官网 9 个页面
│  │  └─ jwxt/               # 教务 6 个页面
│  ├─ styles/                # tokens / base / components / layout / pages / jwxt
│  ├─ main.tsx               # 应用入口
│  └─ router.tsx             # 路由表
├─ index.html
├─ vite.config.ts
└─ package.json
```

## 说明

- 教务系统中的专业、课程、成绩、排名、通知等数据均为演示用的静态虚构数据；选课容量与冲突规则由前端本地计算，不涉及真实教务数据库。
- 项目未接入任何统计、追踪或第三方接口。
- 图片均为 AI 生成的虚构校园场景，仅用于演示。
