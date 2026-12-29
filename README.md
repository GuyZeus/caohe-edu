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
| 学院详情 | `/schools/:slug` | 学院介绍、本科专业（可展开培养目标 / 核心课程 / 就业方向）、师资团队卡片、科研平台与成果、相关新闻 |
| 招生就业 | `/admissions` | 本科/研究生招生、招生选科助手（按选考科目与兴趣方向匹配可报专业并跳回院系详情）、就业服务、常见问题（FAQ）、招生咨询 |
| 新闻中心 | `/news` | 分类筛选（`?cat=`，带分类计数）+ 关键词搜索（`?q=`）+ 加载更多 |
| 新闻详情 | `/news/:id` | 阅读进度条、正文字号三态、复制链接（含演示提示）、长文自动目录与段落锚点、相关阅读、上一篇/下一篇 |
| 校园生活 | `/campus` | 学在 / 食在 / 住在 / 动在漕河、校历、新生指南、校园风光画廊（灯箱浏览，支持键盘 ← → / Esc） |
| 全局搜索 | 任意页面（Ctrl / ⌘ + K） | 搜索弹窗统一检索新闻、学院、专业与课程，支持方向键选择、Enter 直达、Esc 关闭，结果悬停提前加载目标页面 |
| 外观主题 | 页脚 / 教务侧栏 | 跟随系统 / 浅色 / 深色三态切换，偏好保存在浏览器本地，首屏内联脚本防止闪烁 |
| 404 | 任意未匹配路径 | 友好的页面未找到提示与回首页入口 |

### 演示版教务系统（需登录，状态存于 localStorage）

| 页面 | 路径 | 内容 |
| --- | --- | --- |
| 登录 | `/jwxt/login` | 学号 + 密码表单、显示/隐藏密码、错误提示、演示账号一键填入，提供 3 个不同学院 / 年级的演示账号卡片 |
| 学业概览 | `/jwxt` | 当前登录学生的问候语、GPA / 学分 / 本学期已选 / 专业排名统计、课表速览、待办与通知 |
| 选课中心 | `/jwxt/courses` | 31 门课程，支持搜索、按开课单位 / 类别筛选、排序与快捷筛选（含「候补中」）；筛选条件同步到 URL；选课 / 退选弹窗确认、时间冲突、名额已满、学分上限（28 学分）校验；预选 → 正选 → 补退选三阶段切换，满员课程可加入 / 退出候补并展示顺位 |
| 我的课表 | `/jwxt/schedule` | 周次切换（全部 / 1–8 周 / 9–16 周）、周一至周五色块课表、已选课程一览；支持导出每周重复的 `.ics` 日历文件与 A4 横向打印 |
| 考试安排 | `/jwxt/exams` | 考试周日程按日期分组，展示时间 / 考场 / 座位号；随选课结果同步更新，并链接考试通知与课表入口 |
| 成绩查询 | `/jwxt/grades` | 按当前学生读取历史成绩：学期筛选、GPA / 加权均分 / 获得学分 / 修读门数统计、学习分析（学期 GPA 折线图、学分构成、成绩分布）、成绩明细与绩点换算说明 |
| 个人信息 | `/jwxt/profile` | 当前学生学籍信息、培养方案进度（四个模块可展开课程清单，标记已修 / 在修 / 未修并显示学分缺口预警）、账号说明、快捷入口 |

**演示账号**（三个账号共享演示密码 `caohe1952`，登录页可一键填入）

| 学号 | 姓名 | 年级 / 专业 |
| --- | --- | --- |
| `2024010101` | 林知远 | 2024 级 · 水利与环境学院 · 水利水电工程 |
| `2025010201` | 苏晚晴 | 2025 级 · 文学院 · 汉语言文学 |
| `2024010301` | 陆行舟 | 2024 级 · 计算机与人工智能学院 · 计算机科学与技术 |

登录后在教务系统的选课、候补与培养方案状态会按学号隔离写入浏览器 `localStorage`，刷新后保持；清除以下键即可重置为初始状态：

- `caohe.jwxt.session.v1`（登录会话）
- `caohe.jwxt.selected.v1`（默认账号 v1 兼容键）与 `caohe.jwxt.selected.v1.<学号>`（各账号已选课程）
- `caohe.jwxt.waitlist.v1.<学号>`（各账号候补队列）
- `caohe.jwxt.round.v1`（选课轮次）
- `caohe.theme.v1`（主题偏好，仅存 `light` / `dark`；跟随系统时自动删除）

## 技术栈

- **Vite 8** + **React 19** + **TypeScript 7**（`strict`，路径别名 `@/* → src/*`）
- **react-router-dom 7**（`createBrowserRouter`，页面级懒加载）
- **oxlint**（`npm run lint`）
- **Vitest 5** + jsdom + Testing Library + coverage-v8（单元测试与覆盖率）
- **Playwright**（`@playwright/test`，chromium 端到端冒烟）
- **sharp**（本地运行 `scripts/optimize-images.mjs` 生成 WebP，不参与线上构建）
- **GitHub Actions**（PR 质量检查 + main 自动部署）与 **Dependabot**（npm / Actions 周更）
- 纯手写 CSS：设计 token + `@layer` 分层（reset / base / components / pages / jwxt / utilities），无 UI 框架

### 现代 Web 实践（参考 Modern Web Guidance）

- 同文档视图过渡（View Transitions）及降级
- 原生 `<dialog>` 与 `@starting-style` 进出场动画（退选确认、图片灯箱）
- 滚动驱动动画（`animation-timeline: scroll()`，带 JS 降级）的阅读进度条
- 容器查询、`text-wrap: balance / pretty`、`content-visibility`、`fetchpriority="high"` 首屏图
- 响应式图片：`<picture>` + `srcset` / `sizes` 输出 480 / 960 / 1280（hero 为 1600）三档 WebP，保留 JPG 回退并由组件自动写入宽高防 CLS
- 路由预取：`AppLink` 在 hover / focus / touchstart 时预取目标页面 chunk，新闻卡片链接进入视口前 200px 自动预取，共享 loader 且不重复请求
- 三态暗色模式：`<meta name="color-scheme">` + CSS `light-dark()` 驱动全站 token，首屏内联脚本防闪烁，页脚与教务侧栏可切换并持久化
- 搜索命令面板：原生 `<dialog>` + ARIA combobox / listbox 键盘导航，搜索索引通过动态 `import()` 按需加载，不进入首屏主包
- 课表导出与打印：RFC 5545 `.ics`（每周重复、UTF-8 行折叠）与 `@page` A4 横向打印样式；成绩可视化全部手写 SVG / CSS
- 原生 `<details>` 渐进披露：学院专业详情、培养方案模块课程清单与招生选科交互均支持键盘操作与可见焦点；新闻复制链接优先使用 Clipboard API 并提供 `execCommand` 降级
- 语义化表格课表、`aria-current` 导航、表单可访问性标注、`aria-live` 提示区域；动画尊重 `prefers-reduced-motion`

## 快速开始

环境要求：Node.js 20.19+ 或 22.12+。

```bash
npm install
npm run dev            # 启动开发服务器
npm run build          # 类型检查 + 生产构建（输出到 dist/）
npm run preview        # 预览生产构建
npm run lint           # oxlint 检查
npm test               # Vitest 单元测试
npm run test:coverage  # 单元测试 + 覆盖率（阈值：语句/函数/行 ≥ 80%，分支 ≥ 75%）
npm run test:e2e       # Playwright 端到端（首次需 npx playwright install chromium）
npm run optimize:images # 由 src/assets/images/*.jpg 重新生成 optimized/*.webp
```

## 质量保障

- **单元测试**：`src/lib/*.test.ts`、`src/data/{exams,student}.test.ts` 与 `src/context/JwxtProvider.test.tsx` 覆盖绩点换算、排课冲突 / 学分上限 / 满员校验、格式化、本地存储自愈与多账号隔离、全局搜索、课表 `.ics` 导出、成绩分析、主题存储、考试安排、选课轮次与候补、培养方案进度、新闻目录、选科匹配、学院扩展数据及教务状态流转，共 138 条用例。
- **E2E 冒烟**：`e2e/` 包含 5 条官网 / 教务主链路、1 条移动端抽屉导航、2 条质量用例（Q3 多尺寸 WebP + JPG 回退、Q4 路由预取不重复请求）、5 条阶段二体验用例（全局搜索、课表导出打印、成绩可视化、考试安排、三态主题）与 6 条阶段二收官用例（学院详情、新闻阅读工具、选科助手、多演示账号、选课轮次与候补、培养方案明细）；`playwright.config.ts` 自动执行 `build + preview`。
- **CI**：`.github/workflows/ci.yml` 在 PR、非 main 分支 push 和手动触发时运行，`check` job 执行 lint → tsc → 单测覆盖率 → build → 主包 JS gzip ≤ 150 KB 检查；`e2e` job 安装 chromium 跑 `npm run test:e2e`，失败时上传 Playwright 报告与 trace（保留 7 天）。
- **部署守门**：`.github/workflows/deploy.yml` 只在 `main` 推送时运行，发布前同样执行 lint 与单元测试；PR 工作流只有 `contents: read` 权限。
- **依赖更新**：`.github/dependabot.yml` 每周一 09:00（Asia/Shanghai）检查 npm 与 GitHub Actions，minor / patch 分组提 PR，忽略 major。

## 部署

**在线演示（GitHub Pages）**：https://guyzeus.github.io/caohe-edu/

仓库已配置自动部署：推送到 `main` 分支后，GitHub Actions 会依次执行 `npm ci → lint → 单元测试 → build → 发布到 GitHub Pages`（见 `.github/workflows/deploy.yml`）。首次使用前请在仓库 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**（工作流中已带 `enablement: true`，通常会自动开启）。

- **子路径适配**：GitHub Pages 项目页面的地址形如 `https://<user>.github.io/<repo>/`。工作流构建时通过环境变量 `VITE_BASE=/${{ github.event.repository.name }}/` 注入前缀，`vite.config.ts` 的 `base` 与 `src/router.tsx` 的路由 `basename` 会自动跟随。本地验证子路径构建：`VITE_BASE=/caohe-edu/ npm run build`，再用 `VITE_BASE=/caohe-edu/ npm run preview` 打开 `http://localhost:4173/caohe-edu/`。
- **深链接回退**：本项目的 `vite.config.ts` 内置了一个小插件，`npm run build` 时会自动复制 `dist/index.html` 为 `dist/404.html`，因此在 GitHub Pages 上刷新 `/news/xxx` 等深层路由也能由前端路由接管。部署到其他静态托管（Cloudflare Pages、Netlify、Vercel 等）时请配置 SPA fallback 规则（回退到 `index.html`），使用根路径或自定义域名时无需设置 `VITE_BASE`。

## 目录结构

```
├─ .github/
│  ├─ workflows/             # deploy.yml（main 部署）、ci.yml（PR 质量检查 + E2E）
│  └─ dependabot.yml         # npm / Actions 周更
├─ e2e/                      # Playwright：smoke / mobile / quality / phase2 / phase2b
├─ public/
│  └─ favicon.svg            # 校徽图标
├─ scripts/
│  └─ optimize-images.mjs    # sharp 生成三档 WebP
├─ src/
│  ├─ assets/images/         # 13 张 AI 生成的虚构校园图片
│  │  └─ optimized/          # 39 张生成的 WebP（480 / 960 / 1280|1600）
│  ├─ components/
│  │  ├─ ui/                 # AppLink / Logo / Icon / ThemeSwitcher / Breadcrumb / PageHero / NewsCard / ResponsiveImage / Lightbox 等
│  │  ├─ admissions/         # SubjectGuide 招生选科助手
│  │  ├─ layout/             # Header / Footer / SiteLayout / RootLayout
│  │  └─ jwxt/               # JwxtLayout / ToastRegion
│  ├─ context/               # 教务状态（登录、已选课程、候补、轮次、提示）React Context
│  ├─ data/                  # 静态数据：学校、学院（含 collegeExtras 扩展）、新闻、招生、校园、课程、成绩、多演示学生、考试安排
│  ├─ hooks/                 # usePageTitle / useJwxt / useLightDismiss
│  ├─ lib/                   # gpa / schedule / format / jwxtStorage / enrollment / planProgress / newsReading / subjectGuide / search / scheduleExport / gradeAnalytics / theme / routePrefetch 等工具及单测
│  ├─ pages/                 # 官网 9 个页面
│  │  └─ jwxt/               # 教务 7 个页面
│  ├─ test/                  # Vitest 全局 setup
│  ├─ styles/                # tokens / base / components / layout / pages / jwxt
│  ├─ main.tsx               # 应用入口
│  └─ router.tsx             # 路由表
├─ index.html
├─ vite.config.ts
├─ vitest.config.ts
├─ playwright.config.ts
└─ package.json
```

## 说明

- 教务系统中的专业、课程、成绩、排名、通知等数据均为演示用的静态虚构数据；选课容量与冲突规则由前端本地计算，不涉及真实教务数据库。
- 项目未接入任何统计、追踪或第三方接口。
- 图片均为 AI 生成的虚构校园场景，仅用于演示。
