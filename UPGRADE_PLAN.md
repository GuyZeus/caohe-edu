# 漕河大学 · 升级计划（v2 路线图）

> 适用版本：`main` @ `0aa9877`（2026-12-29）
> 说明：本计划面向「漕河大学」官网 + 演示版教务系统的下一阶段迭代，所有估算为单人开发的粗略工作量，不含需求确认时间。

## 1. 现状基线

| 维度 | 当前状态 |
| --- | --- |
| 路由 | 官网 9 页（含 404）+ 教务 6 页，全部已实现；官网/教务子页已按路由懒加载 |
| 代码规模 | TS/TSX 52 个文件约 6,150 行；CSS 约 5,150 行（手写设计系统，无 UI 框架） |
| 数据 | 全部为 `src/data/*.ts` 静态数据：9 学院、52 专业、18 条新闻、31 门课程、33 条成绩；教务状态存 `localStorage`，无后端 |
| 图片 | 13 张 JPG，共约 2.57 MB；首页主视觉已加 `fetchpriority="high"`，其余懒加载 |
| 构建产物 | 主 JS 405.6 kB（gzip 134.3 kB）；CSS 88.7 kB（gzip 16.4 kB）；各页面独立 chunk；构建自动生成 `dist/404.html` |
| 质量 | `tsc` 严格模式通过；oxlint 0 错误、3 条警告（`set-state-in-effect`）；无单元测试、无 E2E、无 CI |
| 部署 | 尚未部署；`vite.config.ts` 未设置 `base`，路由未设置 `basename`，无法直接部署到 GitHub Pages 子路径 |
| 可访问性 | 已有 skip link、语义化课表 `<table>`、原生 `<dialog>`、`aria-live` 提示、`prefers-reduced-motion` 降级；尚未做系统化审计 |

## 2. 升级原则

1. **保持零后端可运行**：默认体验继续纯静态、可离线预览，不破坏现有 `localStorage` 数据。
2. **先质量后功能**：在一轮功能扩张前先补齐错误边界、测试与 CI，避免回归。
3. **数据可迁移**：涉及持久化结构变更时带版本号与迁移函数。
4. **虚构声明不缺席**：所有新增页面、导出的文件与分享卡片保留「虚构演示」标注。

## 3. 阶段总览

| 阶段 | 主题 | 预估工作量 | 核心目标 |
| --- | --- | --- | --- |
| 阶段一 | 质量加固 | 1.5–2.5 人日 | 消除警告、加错误边界、图片瘦身、测试与 CI 基线 |
| 阶段二 | 功能深化 | 4–6 人日 | 全局搜索、教务图表与导出、多演示账号、考试安排等高频体验 |
| 阶段三 | 上线与体验 | 2–3 人日 | GitHub Pages 自动部署、SEO/预渲染、PWA、暗色模式 |
| 阶段四（可选） | 真实后端化 | 8–12 人日 | 抽象数据仓库层、接入 Supabase/Workers、管理端 |

---

## 4. 阶段一：质量加固（建议立即执行）

| 编号 | 事项 | 做法 | 验收标准 |
| --- | --- | --- | --- |
| Q1 | ✅ 消除 3 条 lint 警告 | `News.tsx:27/31`、`Header.tsx:66` 的 `set-state-in-effect`：改为渲染期派生或事件内更新（如搜索时同步重置 `visibleCount`） | `npm run lint` 0 错误 0 警告 |
| Q2 | ✅ 路由错误边界 | 根路由加 `errorElement`（友好错误页 + 重试/回首页），`createBrowserRouter` 外层包一层 ErrorBoundary 捕获渲染异常 | 人为抛错时显示错误页而非白屏 |
| Q3 | 图片优化 | 用 sharp/squoosh 生成 WebP（保留 JPG 回退），补 `width/height` 防 CLS；首屏图加 `srcset`；目标首屏图片体积减半 | 图片总重 ≤ 1.5 MB；Lighthouse 移动端 CLS < 0.05 |
| Q4 | 路由预取 | 对懒加载页面在链接 hover / `IntersectionObserver` 可见时 `import()` 预热 chunk | 首屏仅加载首页 chunk，点击导航无白屏 |
| Q5 | ✅ 数据校验与自愈 | 读取 `localStorage` 时校验 schema（版本号 + 字段检查），损坏数据回退默认值不白屏 | 手动写入非法 JSON 后页面仍正常 |
| Q6 | 单元测试 | 引入 Vitest + Testing Library，覆盖 `lib/gpa`、`lib/schedule`（冲突/学分校验）、`lib/format` 与 `JwxtProvider` 选退选逻辑 | 核心逻辑覆盖率 ≥ 80%，`npm test` 通过 |
| Q7 | E2E 冒烟 | Playwright 覆盖：官网导航、登录失败/成功、选课→退选→刷新保持、课表切换周次、退出登录 | 5 条主链路在 CI 中通过 |
| Q8 | CI | GitHub Actions：push/PR 触发 `lint → tsc → test → build`；开启 Dependabot | 每次 PR 有检查结果，main 构建产物可下载 |

## 5. 阶段二：功能深化

### 5.1 官网

| 编号 | 事项 | 说明 | 预估 |
| --- | --- | --- | --- |
| W1 | 全局搜索（⌘/Ctrl+K） | 基于现有静态数据建轻量倒排索引，统一检索新闻、学院、专业、课程，支持键盘上下选择与直达 | 0.8 人日 |
| W2 | 学院详情增强 | 专业列表展开「培养目标 / 核心课程 / 就业方向」；师资团队卡片；与该院相关的科研成果 | 0.8 人日 |
| W3 | 新闻体验 | 分类统计数、正文目录（长文）、字号大小切换、分享/复制链接按钮（含「演示内容」提示） | 0.5 人日 |
| W4 | 招生选科助手 | 按选考科目与兴趣方向筛选可报专业，结果可一键回到院系详情 | 0.8 人日 |
| W5 | 无障碍补全 | 全站键盘走查：焦点陷阱（lightbox）、焦点可见样式、对比度、`aria-label` 补齐；用 axe 跑自动化检查 | 0.6 人日 |

### 5.2 教务系统

| 编号 | 事项 | 说明 | 预估 |
| --- | --- | --- | --- |
| J1 | 多演示账号 | 增加 2–3 个不同学院/年级的演示学生（如文学院大二、计算机学院大三），登录页可选择；`localStorage` 按学号隔离 | 0.8 人日 |
| J2 | 课表导出与打印 | 生成 `.ics` 日历文件（按周次与节次）；打印专用 CSS 输出 A4 课表 | 0.6 人日 |
| J3 | 成绩可视化 | 学期 GPA 折线图、学分构成与成绩分布图（SVG/CSS 实现，不引图表库），继续遵守 reduced-motion | 0.8 人日 |
| J4 | 考试安排页 | 新增 `/jwxt/exams`：考试周日程表（时间/地点/座位号），与课表、通知联动 | 0.6 人日 |
| J5 | 选课轮次与候补 | 模拟「预选 → 正选 → 补退选」阶段；满员课程可加入候补队列并展示顺位 | 0.8 人日 |
| J6 | 培养方案明细 | `/jwxt/profile` 四个模块可展开查看课程清单、已修/未修状态与学分预警 | 0.6 人日 |
| J7 | ✅ 选课筛选同步 URL | 与新闻中心一致，把关键词/学院/类别/排序写入 `searchParams`，支持分享与刷新保持 | 0.2 人日 |

## 6. 阶段三：上线与体验

| 编号 | 事项 | 说明 | 预估 |
| --- | --- | --- | --- |
| D1 | ✅ GitHub Pages 自动部署 | `vite.config.ts` 支持 `base`（按 `VITE_BASE` 或仓库名注入），路由加 `basename`；新增 deploy workflow 构建并发布 `dist/`（含 `404.html`） | 推送 main 后自动上线，深链接刷新正常 |
| D2 | SEO 与分享 | 静态预渲染关键路由（首页、学院、新闻详情）输出独立 HTML；`sitemap.xml`、`robots.txt`、Open Graph 卡片图、JSON-LD `CollegeOrUniversity` | 分享链接有标题/摘要/图；搜索引擎可抓取正文 |
| D3 | PWA | 接入 Service Worker 预缓存静态资源，离线可浏览已访问页面；补充 manifest 与图标 | 断网后刷新仍可打开已访问页面 |
| D4 | 暗色模式 | 基于现有 tokens 增加 `prefers-color-scheme` 与手动切换（三态），检查深色底文字对比 | 两套主题均通过对比度检查 |
| D5 | 国际化（可选） | 先做官网中文/英文切换（`zh`/`en` 词典 + 路由前缀），教务保持中文 | 官网主要页面英文可用 |
| D6 | 性能守门 | 接入 Lighthouse CI，设定预算：LCP < 2.5s、CLS < 0.05、主 JS gzip < 150 kB | PR 超预算时提示 |

## 7. 阶段四（可选）：真实后端化

适合想把它做成真正可登录、可并发选课的演示系统时启动。

1. **抽象数据层**：把当前 `JwxtProvider` 直接读写 `localStorage` 的逻辑收敛为 `repository` 接口（`getStudent / listCourses / enroll / drop / listGrades`），先跑通本地实现，再接远端。
2. **后端选型**：Supabase（Postgres + Auth + RLS）或 Cloudflare Workers + D1；表结构建议：`students`、`terms`、`courses`、`course_sections`、`enrollments`（唯一约束 `student_id + section_id`）、`grades`、`notices`。
3. **并发正确性**：选课改为服务端事务：校验容量、时间冲突、学分上限，返回明确错误码；前端沿用现有 toast 文案。
4. **认证**：学号 + 密码（bcrypt/scrypt），会话用 httpOnly Cookie；保留「演示账号一键登录」但限只读演示库。
5. **管理端**：简单 CMS 维护新闻、公告、课程容量；发布前预览。
6. **数据与隐私**：全部继续用虚构数据；接口限流；不采集真实个人信息。

## 8. 优先级建议与里程碑

**Top 5 快速收益（已完成 ✅）**：Q1 消除警告 → Q2 错误边界 → Q5 本地数据自愈 → J7 选课参数同步 URL → D1 GitHub Pages 部署（让项目有一个可访问的线上地址）。

| 里程碑 | 包含项 | 交付结果 |
| --- | --- | --- |
| M1「稳」 | Q1–Q8 | 可回归、可自动检查的工程基线 |
| M2「全」 | W1–W5、J1–J7 | 官网可搜索、教务有图表/导出/多账号 |
| M3「上线」 | D1–D4、D6 | 线上可访问、可安装、可离线、可分享 |

## 9. 风险与注意事项

- **GitHub Pages 子路径**：部署到 `https://<user>.github.io/caohe-edu/` 时必须同时配置 `base` 与路由 `basename`，且资源路径、`404.html`、favicon 需一并验证；使用自定义域名可改回根路径。
- **localStorage 兼容**：当前两个 key 为 `caohe.jwxt.session.v1`、`caohe.jwxt.selected.v1`，新增字段或换数据结构时要保留旧数据迁移，避免升级后登录态丢失。
- **包体积**：引入测试、图表或 PWA 依赖时坚持按需引入，主 JS gzip 控制在 150 kB 以内；图表优先手写 SVG/CSS。
- **内容边界**：任何新增的「合作单位」「就业数据」「联系方式」都必须保持虚构，不得使用真实机构名称或真实电话。
- **可访问性回归**：新增弹层一律用原生 `<dialog>` 或遵循 `useLightDismiss`，新动画必须尊重 `prefers-reduced-motion`。

## 10. 进度记录

- **2026-12-29 · 阶段一 Top 5 完成**
  - Q1：`News.tsx` 的草稿与「加载更多」计数、`Header.tsx` 的弹层开关改为渲染期派生，lint 0 错误 0 警告。
  - Q2：新增 `src/pages/RouteError.tsx`（根路由 `errorElement`，含懒加载失败识别）与 `src/components/layout/RootErrorBoundary.tsx`（最外层兜底）；已模拟 chunk 加载失败验证。
  - Q5：新增 `src/lib/jwxtStorage.ts`，`parseSession` / `parseSelectedIds` 校验并自愈：坏 JSON 回退、未知/重复 ID 丢弃、必修补回、冲突/满员/超学分追加项丢弃。
  - J7：选课中心筛选同步 `?q=&college=&cat=&quick=&sort=`，支持直达、刷新保持、清除与非法参数回退。
  - D1：新增 `.github/workflows/deploy.yml`；`vite.config.ts` 支持 `VITE_BASE`，`router.tsx` 同步 `basename`；已在 `/caohe-edu/` 子路径下本地验证首页、深链接、404 与教务系统。
  - 额外修复：模态弹窗内的跳转改用普通导航（`AppLink` 新增 `viewTransition` 开关），并为视图过渡加上「回调未触发时 350ms 兜底直接导航」与 Promise 拒绝处理，解决弹层跳转与懒加载路由下视图过渡卡住的问题。
