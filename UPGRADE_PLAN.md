# 漕河大学 · 升级计划（v3 路线图）

> 适用版本：`main`（2026-12-29，阶段一 Q1–Q8 与阶段二体验首批 W1 / J2 / J3 / J4 / D4 完成）
> 线上地址：https://guyzeus.github.io/caohe-edu/
> 说明：在 v2 路线图基础上更新。阶段一全部完成、M1「稳」达成；阶段二体验首批 5 项已完成并通过验证，M2 / M3 继续推进；工作量均为单人开发的粗略估算。

## 1. 当前基线（v3）

| 维度 | 当前状态 |
| --- | --- |
| 部署 | ✅ 已上线 GitHub Pages；`push main` 自动执行 `lint → 单元测试 → build → 发布`；PR / 非 main 分支由 `ci.yml` 执行 lint、tsc、单测覆盖率、build（含主包 gzip 预算）与 Playwright E2E；构建自动生成 `404.html` 回退深链接 |
| 路由 | 官网 9 页（含 404）+ 教务 7 页，全部懒加载；共享 `pageLoaders` 同时服务路由与预取，`AppLink` 在 hover / focus / touchstart 时预取，新闻卡片链接进入视口提前预取；根路由带 `errorElement`（含 chunk 加载失败识别），最外层有 `RootErrorBoundary` |
| 代码规模 | TS/TSX 75 个文件约 8,550 行（含测试与 E2E）；CSS 6 个文件约 5,900 行（手写设计系统，无 UI 框架） |
| 数据 | 全部 `src/data/*.ts` 静态数据：9 学院、52 专业、18 条新闻、31 门课程、33 条成绩与考试排期；教务状态存 `localStorage`，读取时校验并自愈；主题偏好存独立键 |
| 图片 | 13 张 JPG 共 2.6 MB 作为回退保留；新增 39 张 WebP（480 / 960 / 1280 或 1600 三档，q=70，共 2.6 MB，最大档合计 1.42 MB ≤ 1.5 MB）；全站用 `<picture>` + `srcset` / `sizes` 输出 WebP，`ResponsiveImage` 自动带 `width/height` 防 CLS，首屏 hero 保留 `fetchpriority="high"` |
| 构建产物 | 主 JS 421.27 KB（gzip 140.04 KB）；CSS 105.89 KB（gzip 19.13 KB）；搜索索引动态拆包（gzip 0.99 KB）；各页面独立 chunk；主 JS gzip 距 150 KB 预算还剩 9.96 KB，CI 有硬守门 |
| 质量 | `npm run lint` 0 错误 0 警告；`tsc` 严格模式通过；Vitest 10 个测试文件 107 条用例（Stmts 99.48% / Lines 99.67% / Funcs 100% / Branches 96.33%）；Playwright 13 条 E2E（官网 / 教务主链路、移动端、Q3 / Q4 质量用例与体验首批 5 项）；CI 与 Dependabot 已配置 |
| 可访问性 | 已有 skip link、语义化课表 `<table>`、原生 `<dialog>`、`aria-live` 提示、`prefers-reduced-motion` 降级；搜索弹窗采用 ARIA combobox / listbox 并支持键盘操作；主题切换为带 `aria-pressed` 的按钮组；尚未做系统化审计 |

## 2. 已完成：阶段一 Top 5（2026-12-29）

| 编号 | 结果 | 验证情况 |
| --- | --- | --- |
| Q1 消除 lint 警告 | `News.tsx`、`Header.tsx` 改为渲染期派生状态，删除冗余 `useEffect` | `npm run lint` 0 错误 0 警告 |
| Q2 路由错误边界 | 新增 `RouteError.tsx`（根路由 `errorElement`）+ `RootErrorBoundary.tsx`（最外层兜底） | 模拟页面 chunk 404 时显示友好错误页，可重试 / 回首页 |
| Q5 本地数据自愈 | 新增 `jwxtStorage.ts`：坏 JSON 回退、未知 / 重复 ID 丢弃、必修课补回、冲突 / 满员 / 超学分追加项丢弃 | 4 组异常数据实测通过，修复结果写回存储 |
| J7 选课筛选同步 URL | 选课中心读写 `?q=&college=&cat=&quick=&sort=` | 直达回填、刷新保持、清除筛选、非法参数回退均通过 |
| D1 GitHub Pages 自动部署 | 新增 `.github/workflows/deploy.yml`，`VITE_BASE` + `basename` 适配 `/caohe-edu/` 子路径 | 工作流 success；线上首页、静态资源 200，深链接由 `404.html` 回退接管 |

额外修复：弹层（搜索弹窗、移动端抽屉）内跳转不生效、视图过渡在懒加载路由下卡住的问题；`AppLink` 新增 `viewTransition` 开关，视图过渡增加 350ms 兜底与 Promise 拒绝处理。

## 3. 已完成：阶段一收尾 5 项（2026-12-29）

阶段一剩余 Q3 / Q4 / Q6 / Q7 / Q8 已按「先织检查网 → 再写测试 → 再做优化 → 最后端到端验证」的顺序完成，M1「稳」达成。

| 编号 | 结果 | 验证情况 |
| --- | --- | --- |
| Q8 CI 与 Dependabot | 新增 `.github/workflows/ci.yml`：PR、非 main 分支 push、手动触发，`check` job 执行 lint → tsc → 单测覆盖率 → build → 主包 gzip ≤ 150 KB 检查，`e2e` job 安装 chromium 跑 `npm run test:e2e` 并上传失败报告 / trace；新增 `.github/dependabot.yml`（npm 与 github-actions 周一 09:00 Asia/Shanghai，minor / patch 分组，忽略 major）；`deploy.yml` 在 lint 后加入单元测试步骤 | 本地等价命令全部通过；推送后由 Actions 自动验证，PR 工作流权限只读（`contents: read`） |
| Q6 单元测试 | 引入 Vitest 5 + jsdom + Testing Library + coverage-v8；新增 `vitest.config.ts`、`src/test/setup.ts` 与 5 个测试文件：`gpa`、`schedule`、`format`、`jwxtStorage`、`JwxtProvider`；`package.json` 增加 `test` / `test:coverage` | 78 条用例全部通过；Stmts 100% / Branches 96.9% / Funcs 100% / Lines 100%，高于 80 / 75 / 80 / 80 阈值；已接入 CI 与 deploy |
| Q3 图片优化 | 新增 `scripts/optimize-images.mjs`（sharp，q=70，13 张 JPG 生成 480 / 960 / 1280 或 1600 三档 39 张 WebP，输出到 `src/assets/images/optimized/`）；新增 `ResponsiveImage` 组件，以 `<picture><source type="image/webp" srcset sizes>` + `<img>` JPG 回退输出并自动补 `width/height`；全部页面直接 `<img>` 已替换，`base.css` 补 `picture { display: contents; }`；`package.json` 增加 `optimize:images` | 最大档 WebP 合计 1458.4 KB ≤ 1.5 MB；构建通过；E2E 质量用例验证主视觉 `<picture>` 加载多尺寸 WebP、保留 JPG 回退与原始宽高；其余 13 张图逐页显示正常无变形 |
| Q4 路由预取 | 新增 `src/lib/routePrefetch.ts`：共享 `pageLoaders`、`loaderForPath`、`prefetchRoute`（WeakSet 防重复、失败可重试，支持学院 / 新闻 / 教务路径）；`router.tsx` 复用同一 loader；`AppLink` 新增 `preload`（默认开启，hover / focus / touchstart 触发，`'visible'` 用 IntersectionObserver 提前 200px 预取）；`NewsCard` 标题链接启用视口预取 | E2E 质量用例验证：首屏只加载首页 chunk，hover「院系设置」后仅请求一次 `Schools-*.js`，点击不再重复请求；lint 0/0、构建通过 |
| Q7 E2E 冒烟 | 引入 `@playwright/test`（chromium）；`playwright.config.ts` 用 `webServer` 启动 build + preview；`e2e/smoke.spec.ts` 覆盖官网主导航、登录失败 / 成功、选课→刷新保持→退选→刷新保持、课表周次切换、退出登录后访问教务回登录页；`e2e/mobile.spec.ts` 覆盖移动端抽屉导航；`e2e/quality.spec.ts` 覆盖 Q3 / Q4；失败保留 trace、截图与报告 | 本地 `npx playwright test` 8 条全部通过（约 10 秒）；CI 失败自动上传 `playwright-report` 与 `test-results`（保留 7 天） |

> 说明：Q6 和 Q7 的依赖只装在 devDependencies；Q3 的 `sharp` 只在本地生成图片时使用，不参与线上构建。

## 3.1 已完成：阶段二体验首批 5 项（2026-12-29）

按「暗色主题基础 → 全局搜索 → 课表导出打印 → 成绩可视化 → 考试安排页」的顺序完成，全部为纯前端实现，未引入新的运行时依赖。

| 编号 | 结果 | 验证情况 |
| --- | --- | --- |
| W1 全局搜索 | 新增 `src/lib/search.ts` 轻量索引（新闻 / 学院 / 专业 / 课程统一检索，标题权重排序）；`Header.tsx` 改为 ARIA combobox + listbox 命令面板，支持 Ctrl / ⌘+K 打开、↑↓ 选择、Enter 直达、Esc 关闭、悬停预取，搜索模块打开弹窗时动态 `import()` | 单测 `search.test.ts` 6 条；E2E 验证快捷键打开、键盘选择新闻并跳转详情、Esc 关闭；搜索模块独立 chunk gzip 0.99 KB，不增大主包 |
| J2 课表导出与打印 | 新增 `src/lib/scheduleExport.ts`：以 2026-09-07 为第 1 周周一生成每周重复 `.ics`（RFC 5545 转义、UTF-8 字节行折叠、浮动的本地时间）；课表页新增「导出 .ics」「打印课表」与打印专用表头；`jwxt.css` 追加 `@page A4 landscape` 与完整打印样式 | 单测 `scheduleExport.test.ts` 5 条；E2E 验证下载 `caohe-schedule-2026-2027-1.ics`、调用打印、打印媒体下隐藏工具区并显示打印表头 |
| J3 成绩可视化 | 新增 `src/lib/gradeAnalytics.ts` 纯函数；成绩页加入「学习分析」三卡：手写 SVG 学期 GPA 趋势（动态 Y 轴、选中学期高亮）、CSS 学分构成堆叠条与明细、CSS 成绩分布柱状图；动画仅在 `prefers-reduced-motion: no-preference` 启用 | 单测 `gradeAnalytics.test.ts` 5 条；E2E 验证三张图表渲染与切换学期高亮联动 |
| J4 考试安排页 | 新增 `src/data/exams.ts`（9 门预置课程固定考场与座位号，其余课程按序号生成稳定演示考场）与 `/jwxt/exams` 页面：考试周日程按日期分组，展示时间 / 考场 / 座位号，顶部链接考试通知，空选课状态有引导；接入教务侧栏导航、路由与预取，概览待办与课表页入口均指向考试安排 | 单测 `exams.test.ts` 5 条；E2E 验证概览待办链接、9 场考试与考场座位号展示、加选课程后同步变为 10 场 |
| D4 暗色模式 | 按 Modern Web Guidance 暗色模式指南，以 `<meta name="color-scheme">` + CSS `light-dark()` 实现三态主题（跟随系统 / 浅色 / 深色），`index.html` 内联脚本防闪烁；新增 `src/lib/theme.ts` 与 `ThemeSwitcher`，接入官网页脚与教务侧栏；全站 tokens 与页面样式适配亮暗，固定深色品牌区改用固定深色 token | 单测 `theme.test.ts` 8 条；E2E 验证三态切换、`aria-pressed`、`meta` 同步、`localStorage` 持久化及刷新保持 |

### 阶段二体验首批验证汇总

- `npm run lint`：0 错误 0 警告（83 个文件）。
- `npx tsc -b`：通过。
- `npm run test:coverage`：10 个测试文件 107 条用例全部通过；Stmts 99.48% / Lines 99.67% / Funcs 100% / Branches 96.33%，覆盖率统计范围已纳入 `search` / `scheduleExport` / `gradeAnalytics` / `theme` / `exams`。
- `npm run build`：主 JS 421.27 KB（gzip 140.04 KB ≤ 150 KB）；CSS 105.89 KB（gzip 19.13 KB）。
- `npx playwright test`：13 条全部通过（新增 `e2e/phase2.spec.ts` 5 条）。

## 4. 阶段二：功能深化

### 4.1 官网

| 编号 | 事项 | 说明 | 预估 |
| --- | --- | --- | --- |
| W1 | ✅ 全局搜索（⌘/Ctrl+K） | 已完成：`search.ts` 索引 + Header 命令面板，统一检索新闻、学院、专业、课程，支持键盘上下选择、Enter 直达与 Esc 关闭，模块按需加载 | — |
| W2 | 学院详情增强 | 专业列表展开「培养目标 / 核心课程 / 就业方向」；师资团队卡片；与该院相关的科研成果 | 0.8 人日 |
| W3 | 新闻体验 | 分类统计数、正文目录（长文）、字号大小切换、分享 / 复制链接按钮（含「演示内容」提示） | 0.5 人日 |
| W4 | 招生选科助手 | 按选考科目与兴趣方向筛选可报专业，结果可一键回到院系详情 | 0.8 人日 |
| W5 | 无障碍补全 | 全站键盘走查：焦点陷阱（lightbox）、焦点可见样式、对比度、`aria-label` 补齐；用 axe 跑自动化检查并接入 CI | 0.6 人日 |

### 4.2 教务系统

| 编号 | 事项 | 说明 | 预估 |
| --- | --- | --- | --- |
| J1 | 多演示账号 | 增加 2–3 个不同学院 / 年级的演示学生（如文学院大二、计算机学院大三），登录页可选择；`localStorage` 按学号隔离并兼容现有 v1 键 | 0.8 人日 |
| J2 | ✅ 课表导出与打印 | 已完成：生成每周重复 `.ics`（RFC 5545 转义与行折叠），课表页支持导出与打印，新增 A4 横向打印专用样式 | — |
| J3 | ✅ 成绩可视化 | 已完成：手写 SVG 学期 GPA 折线图、CSS 学分构成堆叠条、成绩分布柱状图，遵守 `prefers-reduced-motion` | — |
| J4 | ✅ 考试安排页 | 已完成：新增 `/jwxt/exams`，按日期展示考试周日程（时间 / 考场 / 座位号），与选课结果、概览待办、课表入口及考试通知联动 | — |
| J5 | 选课轮次与候补 | 模拟「预选 → 正选 → 补退选」阶段；满员课程可加入候补队列并展示顺位 | 0.8 人日 |
| J6 | 培养方案明细 | `/jwxt/profile` 四个模块可展开查看课程清单、已修 / 未修状态与学分预警 | 0.6 人日 |
| J7 | ✅ 选课筛选同步 URL | 已完成：关键词 / 学院 / 类别 / 快捷筛选 / 排序写入 `searchParams` | — |

## 5. 阶段三：上线与体验

| 编号 | 事项 | 说明 | 预估 |
| --- | --- | --- | --- |
| D1 | ✅ GitHub Pages 自动部署 | 已完成并上线：`vite.config.ts` 支持 `VITE_BASE`、路由带 `basename`、`deploy.yml` 自动发布 `dist/`（含 `404.html`） | — |
| D2 | SEO 与分享（上线后优先） | 关键路由（首页、学院、新闻详情）构建期预渲染独立 HTML；生成 `sitemap.xml`、`robots.txt`、Open Graph 卡片图与 JSON-LD `CollegeOrUniversity` | 1.0 人日 |
| D4 | ✅ 暗色模式 | 已完成：`color-scheme` + `light-dark()` 三态主题（跟随系统 / 浅色 / 深色），页脚与教务侧栏可切换，`localStorage` 持久化并防闪烁 | — |
| D3 | PWA | 接入 Service Worker 预缓存静态资源，离线可浏览已访问页面；补充 manifest 与图标 | 0.8 人日 |
| D6 | 性能守门 | 在 CI 接入 Lighthouse CI，设定预算：LCP < 2.5s、CLS < 0.05、主 JS gzip < 150 kB（建议在 Q3 / Q4 完成后启用） | 0.4 人日 |
| D5 | 国际化（可选） | 先做官网中文 / 英文切换（`zh` / `en` 词典 + 路由前缀），教务保持中文 | 1.0 人日 |

## 6. 阶段四（可选）：真实后端化

适合想把它做成真正可登录、可并发选课的演示系统时启动。

1. **抽象数据层**：把当前 `JwxtProvider` 直接读写 `localStorage` 的逻辑收敛为 `repository` 接口（`getStudent / listCourses / enroll / drop / listGrades`），先跑通本地实现，再接远端。
2. **后端选型**：Supabase（Postgres + Auth + RLS）或 Cloudflare Workers + D1；表结构建议：`students`、`terms`、`courses`、`course_sections`、`enrollments`（唯一约束 `student_id + section_id`）、`grades`、`notices`。
3. **并发正确性**：选课改为服务端事务：校验容量、时间冲突、学分上限，返回明确错误码；前端沿用现有 toast 文案。
4. **认证**：学号 + 密码（bcrypt / scrypt），会话用 httpOnly Cookie；保留「演示账号一键登录」但限只读演示库。
5. **管理端**：简单 CMS 维护新闻、公告、课程容量；发布前预览。
6. **数据与隐私**：全部继续用虚构数据；接口限流；不采集真实个人信息。

## 7. 里程碑与推荐批次

| 批次 | 包含项 | 交付结果 | 预估 |
| --- | --- | --- | --- |
| 已完成（2026-12-29） | Q1、Q2、Q5、J7、D1 | 质量兜底 + 线上可访问 | 已完成 |
| 已完成（2026-12-29） | Q8 → Q6 → Q3 → Q4 → Q7 | M1「稳」达成：可回归、可自动检查的工程基线 + 更轻的图片与更顺的导航 | 已完成 |
| 体验首批（阶段二） | W1、J2、J3、J4、D4 | 已完成（2026-12-29）：全局搜索、课表导出与打印、成绩图表、考试安排、暗色模式 | 已完成 |
| 上线增强（阶段三） | D2、D3、D6、W5 | 可分享、可安装、可离线、指标有守门 | 约 2.8 人日 |

| 里程碑 | 包含项 | 状态 |
| --- | --- | --- |
| M1「稳」 | Q1–Q8 | ✅ 已完成（2026-12-29） |
| M2「全」 | W1–W5、J1–J7 | 进行中：W1、J2、J3、J4、J7 已完成 |
| M3「上线」 | D1–D4、D6 | 进行中：D1、D4 已完成 |

## 8. 风险与注意事项

- **GitHub Pages 配置**：仓库 Pages 已开启（Source = GitHub Actions），`deploy.yml` 只在 main 推送时发布；不要提交 `dist/`；`VITE_BASE` 只在 CI 构建时注入，本地开发默认 `/`；若以后换自定义域名或根路径托管，可去掉 `VITE_BASE`。
- **包体积余量很小**：主 JS gzip 140.04 KB，距 150 KB 预算仅 9.96 KB，CI 已有硬守门。图表、搜索、动画优先手写 SVG / CSS / 原生 API；搜索索引已通过动态 `import()` 拆出主包；测试、Playwright、sharp 严格放 devDependencies。
- **localStorage 兼容**：当前键包括 `caohe.jwxt.session.v1`、`caohe.jwxt.selected.v1` 与 `caohe.theme.v1`（仅存 `light` / `dark`，跟随系统时删除）；J1 多账号改造时要保留旧键迁移，避免升级后登录态丢失。
- **CI 权限与成本**：PR 工作流只读（`contents: read`），不要给 PR 授予 `pages: write`；E2E 只跑 chromium；Dependabot 每周分组提 minor / patch，忽略 major，升级依赖后以 lint + 单测 + E2E 回归。
- **图片优化回归**：修改或新增 JPG 后运行 `npm run optimize:images` 重新生成 WebP，并确认新图已纳入 `images.ts`；逐页检查首页、校园画廊（灯箱）、新闻详情、学院页的裁切与清晰度，确认 LCP 图仍带 `fetchpriority="high"`。
- **新增懒加载路由**：需同步登记到 `src/lib/routePrefetch.ts` 的 `pageLoaders`（路由与预取共用），否则预取拿不到对应 chunk。
- **内容边界**：任何新增的「合作单位」「就业数据」「联系方式」都必须保持虚构，不得使用真实机构名称或真实电话。
- **可访问性回归**：新增弹层一律用原生 `<dialog>` 或遵循 `useLightDismiss`，新动画必须尊重 `prefers-reduced-motion`；全局搜索等键盘交互需可见焦点。

## 9. 进度记录

- **2026-12-29 · 阶段二体验首批 5 项完成**
  - W1：新增 `src/lib/search.ts`（新闻 / 学院 / 专业 / 课程统一索引，标题权重与多关键词匹配）与 Header 命令面板（Ctrl / ⌘+K、↑↓ / Enter / Esc、悬停预取），搜索模块动态加载为独立 chunk。
  - J2：新增 `src/lib/scheduleExport.ts`（每周重复 `.ics`，RFC 5545 转义与 UTF-8 行折叠）；课表页新增导出 / 打印按钮与打印专用表头；`jwxt.css` 增加 A4 横向打印样式。
  - J3：新增 `src/lib/gradeAnalytics.ts` 与成绩页「学习分析」三卡（SVG 学期 GPA 趋势、CSS 学分构成堆叠条、成绩分布柱状图），动画尊重 `prefers-reduced-motion`。
  - J4：新增 `src/data/exams.ts` 与 `/jwxt/exams` 考试安排页，按日期展示考试周日程（时间 / 考场 / 座位号），接入教务导航、路由预取、概览待办与课表入口，并与考试通知及选课结果联动。
  - D4：新增 `src/lib/theme.ts` 与 `ThemeSwitcher`，以 `color-scheme` + `light-dark()` 实现三态主题与防闪烁，全站样式适配亮暗。
  - 全套验证：`npm run lint` 0 错误 0 警告，`npx tsc -b` 通过，`npm run test:coverage` 10 个文件 107/107 通过（Stmts 99.48% / Branches 96.33% / Funcs 100% / Lines 99.67%），`npm run build` 主 JS gzip 140.04 KB（≤ 150 KB），`npx playwright test` 13/13 通过。
- **2026-12-29 · 阶段一收尾 5 项完成（M1 达成）**
  - Q8：新增 `.github/workflows/ci.yml`（PR / 非 main push / 手动；check + e2e 两个 job）与 `.github/dependabot.yml`；`deploy.yml` 增加单元测试步骤。
  - Q6：新增 Vitest 配置与 5 个测试文件共 78 条用例，覆盖 `gpa` / `schedule` / `format` / `jwxtStorage` / `JwxtProvider`；Stmts / Lines / Funcs 100%、Branches 96.9%，`npm test` / `npm run test:coverage` 可用。
  - Q3：新增 `scripts/optimize-images.mjs` 与 `ResponsiveImage`，13 张 JPG 生成 39 张 WebP（max 档合计 1458.4 KB），全站 `<picture>` 输出 WebP + JPG 回退并带显式宽高。
  - Q4：新增 `routePrefetch.ts` 共享 loader 与预取逻辑，`AppLink` 支持 hover / focus / touchstart 与 `'visible'` 视口预取，`NewsCard` 启用视口预取。
  - Q7：新增 Playwright 配置与 `e2e/` 下 8 条用例（6 条冒烟 / 移动端 + 2 条 Q3 / Q4 质量用例），本地全部通过。
  - 全套验证：`npm run lint` 0 错误 0 警告，`npx tsc -b` 通过，`npm run test:coverage` 78/78 通过，`npm run build` 主 JS 415.47 KB（gzip 137.76 KB ≤ 150 KB），`npx playwright test` 8/8 通过。
- **2026-12-29 · v3 计划更新**
  - 阶段一 Top 5 已全部完成并上线：Q1 lint 0/0、Q2 路由错误边界、Q5 本地数据自愈、J7 选课筛选同步 URL、D1 GitHub Pages 自动部署（工作流 success，线上地址可访问）。
  - 重排阶段一剩余事项为下一批：Q8 CI → Q6 单元测试 → Q3 图片优化 → Q4 路由预取 → Q7 E2E。
  - 因站点已上线，将 D2（SEO 与分享）在阶段三中提前；主 JS gzip 余量提示纳入风险。
  - 本地仓库已与远端 `main`（`31c48da`）同步。
- **2026-12-29 · 阶段一 Top 5 完成**
  - Q1：`News.tsx` 的草稿与「加载更多」计数、`Header.tsx` 的弹层开关改为渲染期派生，lint 0 错误 0 警告。
  - Q2：新增 `src/pages/RouteError.tsx`（根路由 `errorElement`，含懒加载失败识别）与 `src/components/layout/RootErrorBoundary.tsx`（最外层兜底）；已模拟 chunk 加载失败验证。
  - Q5：新增 `src/lib/jwxtStorage.ts`，`parseSession` / `parseSelectedIds` 校验并自愈：坏 JSON 回退、未知 / 重复 ID 丢弃、必修补回、冲突 / 满员 / 超学分追加项丢弃。
  - J7：选课中心筛选同步 `?q=&college=&cat=&quick=&sort=`，支持直达、刷新保持、清除与非法参数回退。
  - D1：新增 `.github/workflows/deploy.yml`；`vite.config.ts` 支持 `VITE_BASE`，`router.tsx` 同步 `basename`；已在 `/caohe-edu/` 子路径下本地验证首页、深链接、404 与教务系统；GitHub Pages 已开启并由 Actions 成功部署。
  - 额外修复：模态弹窗内的跳转改用普通导航（`AppLink` 新增 `viewTransition` 开关），并为视图过渡加上「回调未触发时 350ms 兜底直接导航」与 Promise 拒绝处理，解决弹层跳转与懒加载路由下视图过渡卡住的问题。
