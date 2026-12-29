# 漕河大学 · 升级计划（v3 路线图）

> 适用版本：`main` @ `31c48da`（2026-12-29）
> 线上地址：https://guyzeus.github.io/caohe-edu/
> 说明：在 v2 路线图基础上更新。阶段一 Top 5（Q1 / Q2 / Q5 / J7 / D1）已完成并上线，本版刷新基线、明确下一批建议，并重排后续阶段优先级；工作量均为单人开发的粗略估算。

## 1. 当前基线（v3）

| 维度 | 当前状态 |
| --- | --- |
| 部署 | ✅ 已上线 GitHub Pages，`push main` 自动执行 `lint → build → 发布`；`base` 与路由 `basename` 跟随 `VITE_BASE`，构建自动生成 `404.html` 回退深链接 |
| 路由 | 官网 9 页（含 404）+ 教务 6 页，全部懒加载；根路由带 `errorElement`（含 chunk 加载失败识别），最外层有 `RootErrorBoundary` |
| 代码规模 | TS/TSX 55 个文件约 6,360 行；CSS 6 个文件约 5,150 行（手写设计系统，无 UI 框架） |
| 数据 | 全部 `src/data/*.ts` 静态数据：9 学院、52 专业、18 条新闻、31 门课程、33 条成绩；教务状态存 `localStorage`，读取时校验并自愈 |
| 图片 | 13 张 JPG 共 2.6 MB；最大的 3 张：`spring-lake.jpg` 299 KB、`avenue.jpg` 272 KB、`hero-campus.jpg` 260 KB；仅首屏主视觉有 `fetchpriority="high"` |
| 构建产物 | 主 JS 399.3 KB（gzip 131.3 KB）；CSS 86.8 KB（gzip 16.1 KB）；各页面独立 chunk；主 JS gzip 距 150 KB 预算还剩 18.7 KB |
| 质量 | `npm run lint` 0 错误 0 警告；`tsc` 严格模式通过；尚无单元测试、E2E、PR 级 CI；无 Dependabot |
| 可访问性 | 已有 skip link、语义化课表 `<table>`、原生 `<dialog>`、`aria-live` 提示、`prefers-reduced-motion` 降级；尚未做系统化审计 |

## 2. 已完成：阶段一 Top 5（2026-12-29）

| 编号 | 结果 | 验证情况 |
| --- | --- | --- |
| Q1 消除 lint 警告 | `News.tsx`、`Header.tsx` 改为渲染期派生状态，删除冗余 `useEffect` | `npm run lint` 0 错误 0 警告 |
| Q2 路由错误边界 | 新增 `RouteError.tsx`（根路由 `errorElement`）+ `RootErrorBoundary.tsx`（最外层兜底） | 模拟页面 chunk 404 时显示友好错误页，可重试 / 回首页 |
| Q5 本地数据自愈 | 新增 `jwxtStorage.ts`：坏 JSON 回退、未知 / 重复 ID 丢弃、必修课补回、冲突 / 满员 / 超学分追加项丢弃 | 4 组异常数据实测通过，修复结果写回存储 |
| J7 选课筛选同步 URL | 选课中心读写 `?q=&college=&cat=&quick=&sort=` | 直达回填、刷新保持、清除筛选、非法参数回退均通过 |
| D1 GitHub Pages 自动部署 | 新增 `.github/workflows/deploy.yml`，`VITE_BASE` + `basename` 适配 `/caohe-edu/` 子路径 | 工作流 success；线上首页、静态资源 200，深链接由 `404.html` 回退接管 |

额外修复：弹层（搜索弹窗、移动端抽屉）内跳转不生效、视图过渡在懒加载路由下卡住的问题；`AppLink` 新增 `viewTransition` 开关，视图过渡增加 350ms 兜底与 Promise 拒绝处理。

## 3. 下一批建议：阶段一收尾 5 项（推荐立即执行，约 2.5–3 人日）

阶段一还剩 Q3 / Q4 / Q6 / Q7 / Q8。建议按「先织检查网 → 再写测试 → 再做优化 → 最后端到端验证」的顺序推进：**Q8 → Q6 → Q3 → Q4 → Q7**。

| 编号 | 事项 | 具体做法 | 验收标准 | 预估 |
| --- | --- | --- | --- | --- |
| Q8 | CI 与 Dependabot（先做，0.2 人日） | 新增 `.github/workflows/ci.yml`：`pull_request` 及非 main 分支 push 触发 `npm ci → lint → tsc --noEmit → build`（Q6/Q7 完成后追加 `test` / `e2e`）；`deploy.yml` 保持只在 main 发布，避免 PR 拿到 Pages 权限；新增 `.github/dependabot.yml`（npm 与 github-actions 周更，小版本分组） | 开 PR 能看到检查项；故意写错 lint / 类型时 CI 标红；main 部署流程不受影响 | 0.2 人日 |
| Q6 | 单元测试 | 引入 Vitest + jsdom + Testing Library + coverage-v8（均为 devDependencies，不进主包）；覆盖：`lib/gpa`（绩点换算、加权均分、边界）、`lib/schedule`（时间冲突、学分上限、满员）、`lib/format`、`lib/jwxtStorage`（坏 JSON、未知 / 重复 ID、冲突 / 满员 / 超学分过滤、必修补回）、`JwxtProvider`（登录 / 退出、选课 / 退选、存储写回）；`package.json` 增加 `test` / `test:coverage`，并接入 CI | 核心逻辑语句覆盖率 ≥ 80%；`npm test` 本地与 CI 均通过；主 JS 体积不变 | 0.7 人日 |
| Q3 | 图片优化 | devDependency 加 `sharp`；新增脚本 `scripts/optimize-images.mjs` 生成 WebP（q≈80，按展示宽度压到 480 / 960 / 1600 三档，hero 保留大图），源 JPG 保留作为回退；页面用 `<picture>` 输出 WebP + JPG 回退，补齐 `width/height` 或 `aspect-ratio` 防 CLS；首页 hero 加 `srcset` / `sizes`、保留 `fetchpriority="high"` | 图片总重 ≤ 1.5 MB（WebP 优先加载）；Lighthouse 移动端 CLS < 0.05、LCP 不退化；首页、校园画廊、新闻详情等 13 张图显示正常无变形 | 0.7 人日 |
| Q4 | 路由预取 | 把路由懒加载的 `import()` 抽成共享映射（`routeModules`）；链接 hover / focus 或 `IntersectionObserver` 进入视口时预热同一 chunk；`AppLink` 增加 `prefetch`（默认开启），移动端用 `IntersectionObserver` / `touchstart`，避免一次性预取全部 | 首屏只加载首页与当前页 chunk；hover「院系设置」「选课中心」等后 Network 提前出现对应 chunk，点击无白屏；不重复请求 | 0.4 人日 |
| Q7 | E2E 冒烟 | 引入 `@playwright/test`（只装 chromium）；`playwright.config.ts` 用 `webServer` 启动 `npm run preview`；5 条主链路：① 官网主导航（首页→学院→新闻→详情） ② 登录失败 / 成功（演示账号） ③ 选课→退选→刷新保持 ④ 课表切换周次 ⑤ 退出登录后访问 `/jwxt` 回到登录页；补 1 条移动端抽屉导航用例；接入 CI，失败时保留 trace / 截图 | 5 条主链路 + 移动端导航在本地与 CI 均通过 | 0.8 人日 |

> 说明：Q6 和 Q7 的依赖只装在 devDependencies；Q3 的 `sharp` 只在本地生成图片时使用，不参与线上构建。

## 4. 阶段二：功能深化

### 4.1 官网

| 编号 | 事项 | 说明 | 预估 |
| --- | --- | --- | --- |
| W1 | 全局搜索（⌘/Ctrl+K） | 基于现有静态数据建轻量索引（可按需预生成 JSON），统一检索新闻、学院、专业、课程，支持键盘上下选择、Enter 直达与 Esc 关闭 | 0.8 人日 |
| W2 | 学院详情增强 | 专业列表展开「培养目标 / 核心课程 / 就业方向」；师资团队卡片；与该院相关的科研成果 | 0.8 人日 |
| W3 | 新闻体验 | 分类统计数、正文目录（长文）、字号大小切换、分享 / 复制链接按钮（含「演示内容」提示） | 0.5 人日 |
| W4 | 招生选科助手 | 按选考科目与兴趣方向筛选可报专业，结果可一键回到院系详情 | 0.8 人日 |
| W5 | 无障碍补全 | 全站键盘走查：焦点陷阱（lightbox）、焦点可见样式、对比度、`aria-label` 补齐；用 axe 跑自动化检查并接入 CI | 0.6 人日 |

### 4.2 教务系统

| 编号 | 事项 | 说明 | 预估 |
| --- | --- | --- | --- |
| J1 | 多演示账号 | 增加 2–3 个不同学院 / 年级的演示学生（如文学院大二、计算机学院大三），登录页可选择；`localStorage` 按学号隔离并兼容现有 v1 键 | 0.8 人日 |
| J2 | 课表导出与打印 | 生成 `.ics` 日历文件（按周次与节次换算日期）；新增打印专用 CSS，输出 A4 课表 | 0.6 人日 |
| J3 | 成绩可视化 | 学期 GPA 折线图、学分构成与成绩分布图（手写 SVG / CSS，不引图表库），遵守 `prefers-reduced-motion` | 0.8 人日 |
| J4 | 考试安排页 | 新增 `/jwxt/exams`：考试周日程表（时间 / 地点 / 座位号），与课表、通知联动 | 0.6 人日 |
| J5 | 选课轮次与候补 | 模拟「预选 → 正选 → 补退选」阶段；满员课程可加入候补队列并展示顺位 | 0.8 人日 |
| J6 | 培养方案明细 | `/jwxt/profile` 四个模块可展开查看课程清单、已修 / 未修状态与学分预警 | 0.6 人日 |
| J7 | ✅ 选课筛选同步 URL | 已完成：关键词 / 学院 / 类别 / 快捷筛选 / 排序写入 `searchParams` | — |

## 5. 阶段三：上线与体验

| 编号 | 事项 | 说明 | 预估 |
| --- | --- | --- | --- |
| D1 | ✅ GitHub Pages 自动部署 | 已完成并上线：`vite.config.ts` 支持 `VITE_BASE`、路由带 `basename`、`deploy.yml` 自动发布 `dist/`（含 `404.html`） | — |
| D2 | SEO 与分享（上线后优先） | 关键路由（首页、学院、新闻详情）构建期预渲染独立 HTML；生成 `sitemap.xml`、`robots.txt`、Open Graph 卡片图与 JSON-LD `CollegeOrUniversity` | 1.0 人日 |
| D4 | 暗色模式 | 基于现有 tokens 增加 `prefers-color-scheme` 与手动切换（亮 / 暗 / 跟随系统三态），检查深色底文字对比 | 0.6 人日 |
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
| 下一批（阶段一收尾） | Q8 → Q6 → Q3 → Q4 → Q7 | M1「稳」达成：可回归、可自动检查的工程基线 + 更轻的图片与更顺的导航 | 约 2.5–3 人日 |
| 体验首批（可选，阶段二） | W1、J2、J3、J4、D4 | 用户可感知的增强：全局搜索、课表导出、成绩图表、考试安排、暗色模式 | 约 3.4 人日 |
| 上线增强（阶段三） | D2、D3、D6、W5 | 可分享、可安装、可离线、指标有守门 | 约 2.8 人日 |

| 里程碑 | 包含项 | 状态 |
| --- | --- | --- |
| M1「稳」 | Q1–Q8 | 进行中：Q1 / Q2 / Q5 已完成，剩 Q3 / Q4 / Q6 / Q7 / Q8 |
| M2「全」 | W1–W5、J1–J7 | 进行中：J7 已完成 |
| M3「上线」 | D1–D4、D6 | 进行中：D1 已完成 |

## 8. 风险与注意事项

- **GitHub Pages 配置**：仓库 Pages 已开启（Source = GitHub Actions），`deploy.yml` 只在 main 推送时发布；不要提交 `dist/`；`VITE_BASE` 只在 CI 构建时注入，本地开发默认 `/`；若以后换自定义域名或根路径托管，可去掉 `VITE_BASE`。
- **包体积余量很小**：主 JS gzip 131.3 KB，距 150 KB 预算仅 18.7 KB。图表、搜索、动画优先手写 SVG / CSS / 原生 API；测试、Playwright、sharp 严格放 devDependencies；CI 中可对主包 gzip 做体积检查。
- **localStorage 兼容**：当前两个键 `caohe.jwxt.session.v1`、`caohe.jwxt.selected.v1`；J1 多账号改造时要保留旧键迁移，避免升级后登录态丢失。
- **CI 权限与成本**：PR 工作流只读（`contents: read`），不要给 PR 授予 `pages: write`；E2E 只跑 chromium，Playwright 浏览器可缓存；`concurrency` 避免重复任务堆积。
- **图片优化回归**：Q3 保留 JPG 回退与显式尺寸，改造后逐页检查首页、校园画廊（灯箱）、新闻详情、学院页的裁切与清晰度，并确认 LCP 图仍带 `fetchpriority="high"`。
- **内容边界**：任何新增的「合作单位」「就业数据」「联系方式」都必须保持虚构，不得使用真实机构名称或真实电话。
- **可访问性回归**：新增弹层一律用原生 `<dialog>` 或遵循 `useLightDismiss`，新动画必须尊重 `prefers-reduced-motion`；全局搜索等键盘交互需可见焦点。

## 9. 进度记录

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
