# 漕河大学 · 升级计划（v3 路线图）

> 适用版本：`main`（2026-12-29，阶段一、阶段二与阶段三上线增强 4 项全部完成）
> 线上地址：https://guyzeus.github.io/caohe-edu/
> 说明：在 v2 路线图基础上更新。阶段一全部完成、M1「稳」达成；阶段二 W2 / W3 / W4 / J1 / J5 / J6 收官，M2 功能深化完成；阶段三 D2 / D3 / D6 / W5 完成，M3「上线」达成（D5 国际化保留为可选后续）；工作量均为单人开发的粗略估算。

## 1. 当前基线（v3）

| 维度 | 当前状态 |
| --- | --- |
| 部署 | ✅ 已上线 GitHub Pages；`push main` 自动执行 `lint → 单元测试 → build（含预渲染与预算检查）→ 发布`；PR / 非 main 分支由 `ci.yml` 执行 lint、tsc、单测覆盖率、build（含构建期预渲染、主包 gzip 预算）与 Playwright E2E；`.github/workflows/lighthouse.yml` 在 PR / main 运行 Lighthouse CI 预算守门；构建生成 33 个公开路由独立 HTML、`404.html` 与离线应用外壳 `app-shell.html` |
| 路由 | 公开侧 33 个路由（首页、学校概况、院系设置、9 个学院详情、招生就业、新闻中心、18 条新闻详情、校园生活）构建期预渲染独立 HTML；教务 7 页 SPA 懒加载；共享 `pageLoaders` 同时服务路由与预取；路由错误边界与根错误边界兜底 |
| 代码规模 | TypeScript / TSX 业务代码、测试、E2E 与构建脚本约 12,000 行（oxlint 扫描 106 个文件）；CSS 6 个文件（手写设计系统，无 UI 框架） |
| 数据 | 全部 `src/data/*.ts` 静态数据：9 学院、52 专业、18 条新闻、31 门课程、3 个演示账号（共 80 条成绩）与考试排期；教务状态存 `localStorage`，读取时校验并自愈；主题偏好存独立键 |
| 图片与分享资产 | 13 张 JPG + 39 张 WebP（480 / 960 / 1280 或 1600 三档）全站 `<picture>` 输出；新增 1200×630 `public/og-image.jpg` 与 192 / 512 / maskable 512 / apple-touch 图标 |
| 构建产物 | 主 JS 435.23 kB（Vite gzip 144.50 kB；`npm run budget` 按 1024 计 139.98 KiB ≤ 150 KB 预算；`VITE_BASE=/caohe-edu/` 140.11 KiB）；CSS 120.02 kB（gzip 21.01 kB）；33 个预渲染 HTML；`sitemap.xml` 33 条 URL；`robots.txt`；`sw.js` 预缓存 11 个应用外壳资源 |
| 质量 | `npm run lint` 0 错误 0 警告（106 个文件）；`tsc` 严格模式通过；Vitest 16 个测试文件 151 条用例（Stmts 99.53% / Lines 99.80% / Funcs 99.46% / Branches 96.84%）；Playwright 27 条 E2E（含亮暗主题 34 个页面/弹层状态 axe 审计 0 违规、键盘焦点闭环、SEO 预渲染与 PWA 离线用例）；Lighthouse 性能 / 无障碍 / 最佳实践 / SEO 均 100（LCP 581 ms、CLS 0、TBT 0 ms）；CI、Lighthouse CI 与 Dependabot 已配置 |
| 可访问性 | 已有 skip link、语义化课表 `<table>`、原生 `<dialog>`（含 `overscroll-behavior: contain` 与打开时锁定滚动）、`aria-live` 提示、`prefers-reduced-motion` 降级；`useFocusTrap` 补强原生弹层的 Tab / Shift+Tab 焦点循环；axe 自动化审计覆盖官网 + 教务 + 灯箱 + 404 的亮暗主题共 34 个状态且 0 违规 |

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

## 3.2 已完成：阶段二功能收官 6 项（2026-12-29）

按「官网内容深化（W2 → W3 → W4）→ 教务能力升级（J1 → J5 → J6）」的顺序完成，全部为纯前端实现，未引入新的运行时依赖；阶段二功能项全部完成。

| 编号 | 结果 | 验证情况 |
| --- | --- | --- |
| W2 学院详情增强 | 新增 `src/data/collegeExtras.ts`（9 个学院的就业方向、3 位师资代表、2 项科研平台）；`CollegeDetail.tsx` 专业卡片用原生 `<details>` 展开「培养目标 / 核心课程 / 就业方向」，新增「师资团队」卡片网格与「科研平台与成果」列表，补充亮暗主题与响应式样式 | 单测 `student.test.ts` 校验 9 个学院扩展数据完整；E2E 验证专业展开、三栏详情、3 张师资卡与 2 项科研平台 |
| W3 新闻体验 | 新增 `src/lib/newsReading.ts`（正文 ≥4 段自动生成段落目录）；`NewsDetail.tsx` 重写：正文字号三态（小 / 标准 / 大）、复制链接（Clipboard API + `execCommand` 降级，提示「演示内容」）、正文段落锚点与右侧「本文目录」；新闻中心保留分类计数芯片 | 单测 `newsReading.test.ts` 2 条；E2E 验证字号切换、复制链接提示与 4 条目录锚点 |
| W4 招生选科助手 | 新增 `src/lib/subjectGuide.ts` 与 `SubjectGuide.tsx`：7 门选考科目多选、7 个兴趣方向、按学院与专业覆盖规则匹配可报专业；招生页新增 `#subject-guide` 与子导航「选科助手」，匹配结果按学院分组并可跳回院系详情 | 单测 `subjectGuide.test.ts` 5 条；E2E 验证选科 / 兴趣筛选、匹配结果与院系详情链接 |
| J1 多演示账号 | 新增苏晚晴（2025 级文学院汉语言文学）与陆行舟（2024 级计算机与人工智能学院计算机科学与技术）两个演示账号，共享演示密码 `caohe1952`；各自拥有独立的初始课表、培养方案与历史成绩；登录页提供账号卡片一键填入；存储按学号隔离（`caohe.jwxt.selected.v1.<学号>` / `caohe.jwxt.waitlist.v1.<学号>`），默认账号双写兼容 v1 键；教务各页面改读当前登录学生与对应成绩 | 单测 `jwxtStorage.test.ts` 新增 6 条、`JwxtProvider.test.tsx` 新增 2 条、`student.test.ts` 校验账号数据与初始课表合法；E2E 验证三个账号登录后的专业、成绩趋势、选课与退出恢复 |
| J5 选课轮次与候补 | 新增 `src/lib/enrollment.ts`：预选 / 正选 / 补退选三阶段元信息、轮次循环与候补队列校验；`JwxtProvider` 增加轮次、候补顺位、加入 / 退出候补方法，轮次全局持久化、候补按学号隔离；选课中心新增轮次步骤条与「进入下一轮 / 重新模拟」、候选筛选与候补动作，补退选阶段关闭新的候补申请 | 单测 `enrollment.test.ts` 5 条、`JwxtProvider.test.tsx` 新增 2 条；E2E 验证轮次切换、候补已关闭、加入 / 退出候补、候补筛选与刷新保持 |
| J6 培养方案明细 | 学生培养方案四个模块补充课程清单；新增 `src/lib/planProgress.ts` 纯函数，按历史成绩与当前选课计算每门课「已修 / 在修 / 未修」与模块学分缺口；`Profile.tsx` 每个模块用 `<details>` 展开课程清单、进度条、缺口预警与状态标签 | 单测 `planProgress.test.ts` 4 条；E2E 验证 4 个模块、通识模块 10 门课程、已修 / 在修 / 未修标记与「还差 5.5 学分」预警 |

### 阶段二功能收官验证汇总

- `npm run lint`：0 错误 0 警告（95 个文件）。
- `npx tsc -b`：通过。
- `npm run test:coverage`：15 个测试文件 138 条用例全部通过；Stmts 99.46% / Lines 99.77% / Funcs 99.42% / Branches 96.78%，覆盖率统计范围已纳入 `enrollment` / `planProgress` / `newsReading` / `subjectGuide` / `student` / `grades` / `collegeExtras`。
- `npm run build`：主 JS 430.20 KB（gzip 142.59 KB ≤ 150 KB）；CSS 119.80 KB（gzip 20.97 KB）；`VITE_BASE=/caohe-edu/` 构建主 JS gzip 142.65 KB。
- `npx playwright test`：19 条全部通过（新增 `e2e/phase2b.spec.ts` 6 条）。

## 3.3 已完成：阶段三上线增强 4 项（2026-12-29）

按「分享可抓取（D2）→ 可安装可离线（D3）→ 指标守门（D6）→ 无障碍补全与自动化（W5）」完成，M3「上线」达成；D5 国际化保留为可选后续。

| 编号 | 结果 | 验证情况 |
| --- | --- | --- |
| D2 SEO 与分享 | 新增 `src/lib/seo.ts`（纯函数 `buildSeo` / `applySeo` / `canonicalUrl` / `absoluteAssetUrl` / `getRoutePath`，默认与自定义 OG / Twitter / JSON-LD），`usePageTitle` 改为路由感知；`index.html` 补静态 SEO、Open Graph、JSON-LD 与 manifest 链接；Home / CollegeDetail / NewsDetail 输出页面级 `WebSite` / `CollegeOrUniversity` / `NewsArticle` + `BreadcrumbList`；`scripts/postbuild.mjs` 用 Playwright 在构建期预渲染 33 个公开路由独立 HTML，生成 `sitemap.xml`（33 条 URL）与 `robots.txt`（按部署 base 屏蔽 `jwxt/`）；新增 1200×630 `public/og-image.jpg` | 单测 `seo.test.ts` 13 条；E2E `seo.spec.ts` 2 条：遍历 sitemap 全部 URL 校验预渲染 HTML、canonical、OG、JSON-LD、robots、manifest 与分享图；验证 SPA 路由切换时标题 / canonical / `og:type` / `article:*` / JSON-LD 同步更新且旧标签清理；`VITE_SITE_URL` 经 `new URL().origin` 归一化主机名大小写（GitHub 上下文 `github.repository_owner` 含大写时仍生成小写 canonical）；`VITE_BASE=/caohe-edu/` 构建核验绝对地址带 `caohe-edu` 前缀 |
| D3 PWA | 新增 `public/manifest.webmanifest`、`public/icons/*`（192 / 512 / maskable 512 / apple-touch）与 `scripts/generate-pwa-assets.mjs`；新增 `src/lib/pwa.ts` 在生产环境按 `BASE_URL` 注册 `sw.js`；`postbuild` 生成带版本号缓存名的 `sw.js`：预缓存 11 个应用外壳资源（入口 JS / 主 CSS / 图标 / manifest / `app-shell.html`），懒加载路由 chunk 首次访问时按需运行时缓存，页面请求网络优先、离线回退已访问页面或应用外壳 | E2E `pwa.spec.ts` 3 条：Manifest 链接与 Service Worker 激活、预缓存清单（不含懒加载 chunk）、受控页面重载；离线重载已访问新闻详情并客户端返回首页；离线访问未访问路由时回退应用外壳并显示根错误边界友好提示 |
| D6 性能守门 | 新增 `lighthouserc.json`（桌面 preset，预算 LCP < 2.5 s、CLS < 0.05、无障碍 ≥ 95、SEO ≥ 95、性能 / 最佳实践警告阈值 90；`chromeFlags` 使用空格分隔字符串 `--no-sandbox --disable-dev-shm-usage` 以兼容 Linux Chromium 沙箱）、`scripts/preview-server.mjs`（供 LHCI 探测的 Vite preview 包装）与 `.github/workflows/lighthouse.yml`（PR / main / 手动触发）；新增 `scripts/check-budget.mjs`（`npm run budget`，主 JS gzip ≤ 150 KB），接入 `ci.yml`、`deploy.yml` 与 Lighthouse workflow；CI 的 build 步骤补充安装 Playwright Chromium 以支持预渲染 | 本地 `npm run budget` 通过（139.98 KiB）；`npm run lighthouse` 全部断言通过，报告显示 Performance / Accessibility / Best Practices / SEO 均 100，LCP 581 ms、CLS 0、TBT 0 ms；`VITE_BASE=/caohe-edu/` 构建预算 140.11 KiB 通过 |
| W5 无障碍补全 | 引入 `@axe-core/playwright` 并接入 E2E；修复 axe 发现的对比度（`--c-gold-700` / `--c-warn` 调整、chip 计数、学院卡片编号、404 装饰码、教务成绩趋势 / 课表文字等）、`label-content-name-mismatch`（品牌链接、校园画廊按钮、演示账号按钮）、`heading-order`（研究生招生卡片）与 `scrollable-region-focusable`（周课表横向滚动区）；原生 `<dialog>` 增加滚动锁定与 `overscroll-behavior: contain`；新增 `useFocusTrap` 补强 Chromium 下首元素 Shift+Tab 逃逸问题，覆盖灯箱、搜索弹窗、移动端抽屉与退选确认弹窗 | E2E `a11y.spec.ts` 3 条：亮色 / 深色主题各覆盖 8 个官网页面、校园灯箱、404、教务登录与 6 个教务页面（共 34 个页面 / 弹层状态）axe 0 违规；键盘闭环验证 skip link、路由切换焦点到一级标题、灯箱焦点陷阱 / 方向键 / Esc 归还焦点、退选弹窗默认聚焦「再想想」与 Esc 恢复焦点 |

### 阶段三上线增强验证汇总

- `npm run lint`：0 错误 0 警告（106 个文件）。
- `npx tsc -b`：通过。
- `npm run test:coverage`：16 个测试文件 151 条用例全部通过；Stmts 99.53% / Lines 99.80% / Funcs 99.46% / Branches 96.84%，覆盖率统计范围已纳入 `seo.ts`。
- `npm run build`：预渲染 33 个公开路由（6 静态 + 9 学院 + 18 新闻），生成 `sitemap.xml`（33 URL）、`robots.txt` 与 `sw.js`（11 个预缓存资源）；主 JS 435.23 kB（Vite gzip 144.50 kB；`npm run budget` 139.98 KiB ≤ 150 KB）；CSS 120.02 kB（gzip 21.01 kB）；`VITE_BASE=/caohe-edu/` 构建主 JS 预算 140.11 KiB。
- `npx playwright test`：27 条全部通过（新增 `e2e/a11y.spec.ts` 3 条、`e2e/pwa.spec.ts` 3 条、`e2e/seo.spec.ts` 2 条）。
- `npm run lighthouse`：Performance 100 / Accessibility 100 / Best Practices 100 / SEO 100；LCP 581 ms（< 2.5 s）、CLS 0（< 0.05）、TBT 0 ms。

## 4. 阶段二：功能深化

### 4.1 官网

| 编号 | 事项 | 说明 | 预估 |
| --- | --- | --- | --- |
| W1 | ✅ 全局搜索（⌘/Ctrl+K） | 已完成：`search.ts` 索引 + Header 命令面板，统一检索新闻、学院、专业、课程，支持键盘上下选择、Enter 直达与 Esc 关闭，模块按需加载 | — |
| W2 | ✅ 学院详情增强 | 已完成：专业卡片用 `<details>` 展开「培养目标 / 核心课程 / 就业方向」；新增师资团队卡片网格、科研平台与成果列表（`collegeExtras.ts`） | — |
| W3 | ✅ 新闻体验 | 已完成：分类计数芯片；长文（≥4 段）自动生成正文目录与段落锚点；正文字号三态切换；复制链接（Clipboard API + 降级）并提示演示内容 | — |
| W4 | ✅ 招生选科助手 | 已完成：7 门选考科目多选 + 7 个兴趣方向，按专业覆盖规则匹配可报专业并按学院分组，可一键跳回院系详情（`#college-majors-title`） | — |
| W5 | ✅ 无障碍补全 | 已完成：axe 自动化审计（亮暗主题 34 个页面 / 弹层状态 0 违规）、对比度与标签名称修复、`useFocusTrap` 弹层焦点陷阱、滚动锁定与键盘走查接入 E2E | — |

### 4.2 教务系统

| 编号 | 事项 | 说明 | 预估 |
| --- | --- | --- | --- |
| J1 | ✅ 多演示账号 | 已完成：新增苏晚晴（文学院 2025 级）与陆行舟（计算机与人工智能学院 2024 级）两个演示账号，共享密码 `caohe1952`；独立培养方案、成绩、选课与候补按学号隔离存储，兼容 v1 键；登录页支持账号卡片一键填入 | — |
| J2 | ✅ 课表导出与打印 | 已完成：生成每周重复 `.ics`（RFC 5545 转义与行折叠），课表页支持导出与打印，新增 A4 横向打印专用样式 | — |
| J3 | ✅ 成绩可视化 | 已完成：手写 SVG 学期 GPA 折线图、CSS 学分构成堆叠条、成绩分布柱状图，遵守 `prefers-reduced-motion` | — |
| J4 | ✅ 考试安排页 | 已完成：新增 `/jwxt/exams`，按日期展示考试周日程（时间 / 考场 / 座位号），与选课结果、概览待办、课表入口及考试通知联动 | — |
| J5 | ✅ 选课轮次与候补 | 已完成：预选 → 正选 → 补退选三阶段步骤条与切换；满员课程可加入 / 退出候补并展示顺位，补退选阶段关闭新候补；候选筛选与刷新保持 | — |
| J6 | ✅ 培养方案明细 | 已完成：`/jwxt/profile` 四个模块用 `<details>` 展开课程清单，结合历史成绩与当前选课标记已修 / 在修 / 未修，显示模块进度与「还差 X 学分」预警 | — |
| J7 | ✅ 选课筛选同步 URL | 已完成：关键词 / 学院 / 类别 / 快捷筛选 / 排序写入 `searchParams` | — |

## 5. 阶段三：上线与体验

| 编号 | 事项 | 说明 | 预估 |
| --- | --- | --- | --- |
| D1 | ✅ GitHub Pages 自动部署 | 已完成并上线：`vite.config.ts` 支持 `VITE_BASE`、路由带 `basename`、`deploy.yml` 自动发布 `dist/`（含 `404.html`） | — |
| D2 | ✅ SEO 与分享（上线后优先） | 已完成：33 个公开路由构建期预渲染独立 HTML；`sitemap.xml`、`robots.txt`、1200×630 Open Graph 卡片图与 JSON-LD（`WebSite` / `CollegeOrUniversity` / `NewsArticle` / `BreadcrumbList`）；SPA 路由切换同步 head | — |
| D4 | ✅ 暗色模式 | 已完成：`color-scheme` + `light-dark()` 三态主题（跟随系统 / 浅色 / 深色），页脚与教务侧栏可切换，`localStorage` 持久化并防闪烁 | — |
| D3 | ✅ PWA | 已完成：Manifest 与全套图标、`sw.js` 预缓存 11 个应用外壳资源，懒加载 chunk 运行时缓存；离线可浏览已访问页面并回退应用外壳 | — |
| D6 | ✅ 性能守门 | 已完成：`.github/workflows/lighthouse.yml` + `lighthouserc.json` 接入 Lighthouse CI（LCP < 2.5 s、CLS < 0.05、无障碍 / SEO ≥ 95）+ `npm run budget` 主 JS gzip ≤ 150 KB | — |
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
| 阶段二收官（2026-12-29） | W2、W3、W4、J1、J5、J6 | 已完成：学院详情增强、新闻阅读工具、招生选科助手、多演示账号、选课轮次与候补、培养方案明细；阶段二功能深化全部完成 | 已完成 |
| 上线增强（阶段三） | D2、D3、D6、W5 | 已完成（2026-12-29）：可分享、可安装、可离线、指标守门与无障碍补全 | 已完成 |

| 里程碑 | 包含项 | 状态 |
| --- | --- | --- |
| M1「稳」 | Q1–Q8 | ✅ 已完成（2026-12-29） |
| M2「全」 | W1–W5、J1–J7 | ✅ 已完成（2026-12-29）：W1–W4、J1–J7 与 W5 全部完成 |
| M3「上线」 | D1–D4、D6 | ✅ 已完成（2026-12-29）：D1、D2、D3、D4、D6 全部完成；D5 国际化保留为可选后续 |

## 8. 风险与注意事项

- **GitHub Pages 配置**：仓库 Pages 已开启（Source = GitHub Actions），`deploy.yml` 只在 main 推送时发布；不要提交 `dist/`；`VITE_BASE` 只在 CI 构建时注入，本地开发默认 `/`；工作流同时注入 `VITE_SITE_URL=https://<owner>.github.io` 供 canonical / sitemap / OG 使用；若以后换自定义域名或根路径托管，可去掉 `VITE_BASE` 并调整 `VITE_SITE_URL`。
- **构建期预渲染依赖 Chromium**：`npm run build` 会执行 `scripts/postbuild.mjs`，用 Playwright 打开本地静态产物预渲染 33 个公开路由；本地首次构建前需 `npx playwright install chromium`，CI 的 `check` / `deploy` / `lighthouse` 均已安装 Chromium。
- **包体积余量较小**：主 JS Vite 报告 435.23 kB（gzip 144.50 kB），`npm run budget` 以 1024 计 139.98 KiB，距 150 KB 预算约 5.5 kB（Vite 口径）/ 10 KiB（预算脚本口径）；CI 有硬守门，Lighthouse CI 另设 LCP / CLS / 无障碍 / SEO 预算。图表、搜索、动画优先手写 SVG / CSS / 原生 API；搜索索引已通过动态 `import()` 拆出主包；测试、Playwright、Lighthouse、sharp 严格放 devDependencies。
- **PWA 缓存与发布**：`sw.js` 由 `postbuild.mjs` 生成，版本号由缓存清单哈希决定，每次构建自动滚动；预缓存只包含应用外壳（11 项），懒加载 chunk 首次访问后进入运行时缓存。若改动缓存策略，需同步更新 `e2e/pwa.spec.ts` 并注意已安装客户端可能短暂使用旧版本；不要手动修改 `dist/sw.js`。
- **站点源大小写与 LHCI 配置**：`VITE_SITE_URL` 在 `vite.config.ts`、`postbuild.mjs` 与 `seo.ts` 三处都经 `new URL().origin` 归一化为小写主机名，避免 GitHub 上下文 `github.repository_owner` 含大写时预渲染 canonical 与运行时不一致；`lighthouserc.json` 的 `chromeFlags` 必须是空格分隔字符串（数组会被 LHCI 拼成逗号串，在 Linux runner 上因缺少 `--no-sandbox` 启动失败）；`seo.ts` 读取环境变量需用 `typeof import.meta.env === 'undefined'` 守卫，兼容 Playwright 直接导入模块。
- **localStorage 兼容**：当前键包括 `caohe.jwxt.session.v1`、`caohe.jwxt.selected.v1` 与按学号隔离的 `caohe.jwxt.selected.v1.<学号>` / `caohe.jwxt.waitlist.v1.<学号>`、`caohe.jwxt.round.v1`、`caohe.theme.v1`（仅存 `light` / `dark`，跟随系统时删除）；默认账号继续双写 `caohe.jwxt.selected.v1` 以兼容 v1 数据，新增账号只读写自己的隔离键。
- **CI 权限与成本**：PR 工作流只读（`contents: read`），不要给 PR 授予 `pages: write`；E2E 只跑 chromium；Dependabot 每周分组提 minor / patch，忽略 major，升级依赖后以 lint + 单测 + E2E 回归。
- **图片优化回归**：修改或新增 JPG 后运行 `npm run optimize:images` 重新生成 WebP，并确认新图已纳入 `images.ts`；逐页检查首页、校园画廊（灯箱）、新闻详情、学院页的裁切与清晰度，确认 LCP 图仍带 `fetchpriority="high"`。
- **新增懒加载路由**：需同步登记到 `src/lib/routePrefetch.ts` 的 `pageLoaders`（路由与预取共用），否则预取拿不到对应 chunk。
- **内容边界**：任何新增的「合作单位」「就业数据」「联系方式」都必须保持虚构，不得使用真实机构名称或真实电话。
- **可访问性回归**：新增弹层一律用原生 `<dialog>` 或遵循 `useLightDismiss`，新动画必须尊重 `prefers-reduced-motion`；全局搜索等键盘交互需可见焦点。

## 9. 进度记录

- **2026-12-29 · 阶段三上线增强 4 项完成（M3 达成）**
  - D2：新增 `src/lib/seo.ts` 与路由感知 `usePageTitle`，首页 / 学院详情 / 新闻详情输出页面级 Open Graph、Twitter Card 与 JSON-LD；`scripts/postbuild.mjs` 在构建期预渲染 33 个公开路由独立 HTML 并生成 `sitemap.xml`、`robots.txt`；新增 1200×630 分享图。
  - D3：新增 manifest、192 / 512 / maskable 图标与 `src/lib/pwa.ts`；postbuild 生成版本化 `sw.js`，预缓存应用外壳，懒加载 chunk 按需缓存，离线可重载已访问页面并回退应用外壳。
  - D6：新增 `lighthouserc.json`、`scripts/preview-server.mjs`、`scripts/check-budget.mjs` 与 `.github/workflows/lighthouse.yml`；`npm run budget` 与 Lighthouse 预算接入 CI 流程；本地 Lighthouse 四项 100（LCP 581 ms、CLS 0）。
  - W5：接入 `@axe-core/playwright`；修复对比度、标签名称不匹配、标题层级与可滚动区域可聚焦问题；新增 `useFocusTrap` 补强灯箱 / 搜索 / 抽屉 / 退选弹窗键盘焦点陷阱，并补齐 dialog 滚动锁定与键盘 E2E。
  - 全套验证：`npm run lint` 0 错误 0 警告（106 个文件），`npx tsc -b` 通过，`npm run test:coverage` 16 个文件 151/151 通过（Stmts 99.53% / Branches 96.84% / Funcs 99.46% / Lines 99.80%），`npm run build` 预渲染 33 页且主 JS 预算通过，`npx playwright test` 27/27 通过，`npm run lighthouse` 全部断言通过。
- **2026-12-29 · 阶段二功能收官 6 项完成（M2 功能深化达成）**
  - W2：新增 `collegeExtras.ts`（9 个学院的就业方向 / 师资 / 科研数据）；学院详情专业卡片用原生 `<details>` 展开三栏详情，新增师资团队与科研平台区块。
  - W3：新增 `newsReading.ts`（长文段落目录）；新闻详情新增字号三态、复制链接（Clipboard API + 降级，演示提示）、段落锚点与右侧本文目录。
  - W4：新增 `subjectGuide.ts` 与 `SubjectGuide.tsx`，招生页新增选科助手（选考科目多选 + 兴趣方向 + 学院分组结果 + 院系详情链接）。
  - J1：新增苏晚晴、陆行舟两个演示账号，各自拥有独立成绩、培养方案与初始课表；登录页账号卡片一键填入；存储按学号隔离并保留 v1 兼容；教务各页面按当前学生渲染。
  - J5：新增 `enrollment.ts` 与轮次 / 候补状态；选课中心加入三阶段步骤条、轮次切换、候补筛选、加入 / 退出候补与顺位展示。
  - J6：新增 `planProgress.ts`；个人信息页四个培养方案模块可展开课程清单并显示已修 / 在修 / 未修状态、模块进度与学分缺口预警。
  - 全套验证：`npm run lint` 0 错误 0 警告，`npx tsc -b` 通过，`npm run test:coverage` 15 个文件 138/138 通过（Stmts 99.46% / Branches 96.78% / Funcs 99.42% / Lines 99.77%），`npm run build` 主 JS gzip 142.59 KB（≤ 150 KB；`VITE_BASE` 构建 142.65 KB），`npx playwright test` 19/19 通过。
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
