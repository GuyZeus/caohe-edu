import { expect, test, type Page } from '@playwright/test'

async function loginDefault(page: Page) {
  await page.goto('/jwxt/login')
  await page.getByRole('button', { name: '填入演示账号' }).click()
  await page.getByRole('button', { name: '登录教务系统' }).click()
  await expect(page).toHaveURL(/\/jwxt$/)
}

async function loginAs(page: Page, name: string) {
  await page.goto('/jwxt/login')
  await page.getByRole('button', { name: new RegExp(`填入\\s*${name}`) }).click()
  await page.getByRole('button', { name: '登录教务系统' }).click()
  await expect(page).toHaveURL(/\/jwxt$/)
}

test('W2：学院详情展开专业方向并展示师资与科研平台', async ({ page }) => {
  await page.goto('/schools/water')
  await expect(page.getByRole('heading', { level: 1, name: '水利与环境学院' })).toBeVisible()

  const major = page.locator('.major-card').first()
  await expect(major.locator('details')).not.toHaveAttribute('open', '')
  await major.locator('summary').click()
  await expect(major.locator('details')).toHaveAttribute('open', '')
  await expect(major.locator('.major-card__detail')).toHaveCount(3)
  await expect(major.locator('.major-card__detail', { hasText: '培养目标' })).toBeVisible()
  await expect(major.locator('.major-card__detail', { hasText: '核心课程' })).toBeVisible()
  await expect(major.locator('.major-card__detail', { hasText: '就业方向' })).toBeVisible()
  await expect(major.locator('.major-card__courses li').first()).toBeVisible()
  await expect(major.locator('.major-card__careers li').first()).toBeVisible()

  await expect(page.getByRole('heading', { level: 2, name: '师资团队' })).toBeVisible()
  await expect(page.locator('.faculty-card')).toHaveCount(3)
  await expect(page.locator('.faculty-card').first()).toContainText('江远帆')
  await expect(page.getByRole('heading', { level: 2, name: '科研平台与成果' })).toBeVisible()
  await expect(page.locator('.research-card')).toHaveCount(2)
})

test('W3：新闻详情支持字号切换、复制链接与长文目录', async ({ page }) => {
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/news/water-ecology-forum-2026')

  const prose = page.locator('.news-article__prose')
  await expect(prose).toHaveClass(/news-article__prose--md/)
  const fontGroup = page.getByRole('group', { name: '正文字号' })
  await fontGroup.getByRole('button', { name: '大', exact: true }).click()
  await expect(prose).toHaveClass(/news-article__prose--lg/)
  await fontGroup.getByRole('button', { name: '小', exact: true }).click()
  await expect(prose).toHaveClass(/news-article__prose--sm/)
  await fontGroup.getByRole('button', { name: '标准', exact: true }).click()
  await expect(prose).toHaveClass(/news-article__prose--md/)

  const toc = page.getByRole('navigation', { name: '本文目录' })
  await expect(toc).toBeVisible()
  await expect(toc.locator('a')).toHaveCount(4)
  await expect(toc.locator('a').first()).toHaveAttribute('href', '#article-section-1')
  await expect(page.locator('#article-section-1')).toBeVisible()

  await page.getByRole('button', { name: '复制链接' }).click()
  await expect(page.locator('.article-toolbar__status')).toContainText('链接已复制（演示内容，仅用于功能演示）')
})

test('W4：招生选科助手按选考科目与兴趣方向筛选专业并链接院系详情', async ({ page }) => {
  await page.goto('/admissions')
  await page.getByRole('navigation', { name: '本页导航' }).getByRole('link', { name: '选科助手' }).click()
  await expect(page).toHaveURL(/#subject-guide$/)

  const guide = page.locator('#subject-guide')
  await expect(guide.getByRole('heading', { level: 2, name: '招生选科助手' })).toBeVisible()
  const summary = guide.locator('.subject-guide__summary')
  await expect(summary).toContainText('尚未选择科目，当前展示全部专业')
  await expect(guide.locator('.subject-group').first()).toBeVisible()

  await guide.getByRole('button', { name: '化学', exact: true }).click()
  await guide.getByRole('button', { name: '生物', exact: true }).click()
  await expect(summary).toContainText('已选科目：化学、生物')
  await expect(guide.locator('.subject-group', { hasText: '生命科学学院' })).toBeVisible()
  await expect(guide.locator('.subject-group', { hasText: '水利与环境学院' })).toHaveCount(0)

  await guide.getByRole('button', { name: '人文与传播', exact: true }).click()
  await expect(guide.locator('.subject-group')).toHaveCount(1)
  const group = guide.locator('.subject-group').first()
  await expect(group).toContainText('文学院')
  await expect(group.locator('.subject-major').first()).toHaveAttribute(
    'href',
    '/schools/humanities#college-majors-title',
  )

  await guide.getByRole('button', { name: '重置条件' }).click()
  await expect(summary).toContainText('尚未选择科目')
  await expect(guide.locator('.subject-group').first()).toBeVisible()
})

test('J1：多演示账号登录后展示各自的专业、成绩、培养方案与独立选课', async ({ page }) => {
  await page.goto('/jwxt/login')
  await expect(page.getByRole('button', { name: /填入\s*林知远/ })).toBeVisible()
  await expect(page.getByRole('button', { name: /填入\s*苏晚晴/ })).toBeVisible()
  await expect(page.getByRole('button', { name: /填入\s*陆行舟/ })).toBeVisible()

  await loginAs(page, '苏晚晴')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('苏晚晴同学')
  await expect(page.locator('.jw-topbar__who')).toContainText('2025010201 · 汉语言文学')

  await page.goto('/jwxt/courses')
  const summary = page.locator('.jw-courses__summary strong')
  await expect(summary).toContainText('已选 10 门 · 17 / 28 学分')
  const ai = page.locator('.jw-course', { hasText: '人工智能导论' })
  await ai.getByRole('button', { name: '选课', exact: true }).click()
  await expect(summary).toContainText('已选 11 门 · 19 / 28 学分')

  await page.goto('/jwxt/grades')
  const insights = page.getByRole('region', { name: '学习分析' })
  await expect(insights.getByRole('list', { name: '各学期绩点与学分' }).locator('li')).toHaveCount(2)

  await page.getByRole('button', { name: '退出登录' }).click()
  await expect(page).toHaveURL(/\/jwxt\/login/)

  await loginAs(page, '陆行舟')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('陆行舟同学')
  await expect(page.locator('.jw-topbar__who')).toContainText('2024010301 · 计算机科学与技术')
  await page.goto('/jwxt/courses')
  await expect(summary).toContainText('已选 10 门 · 21.5 / 28 学分')

  await page.getByRole('button', { name: '退出登录' }).click()
  await loginAs(page, '林知远')
  await page.goto('/jwxt/courses')
  await expect(summary).toContainText('已选 9 门 · 24 / 28 学分')
})

test('J5：选课轮次切换、满员课程候补队列与刷新保持', async ({ page }) => {
  await loginDefault(page)
  await page.goto('/jwxt/courses')

  const roundTitle = page.locator('.jw-rounds__title')
  await expect(roundTitle).toHaveText('选课轮次 · 预选阶段')
  await page.getByRole('button', { name: '进入正选阶段' }).click()
  await expect(roundTitle).toHaveText('选课轮次 · 正选阶段')
  await page.getByRole('button', { name: '进入补退选阶段' }).click()
  await expect(roundTitle).toHaveText('选课轮次 · 补退选阶段')

  const python = page.locator('.jw-course', { hasText: 'Python 程序设计' })
  await expect(python.getByRole('button', { name: '候补已关闭' })).toBeDisabled()

  await page.locator('.jw-round-step', { hasText: '预选阶段' }).click()
  await expect(roundTitle).toHaveText('选课轮次 · 预选阶段')
  await python.getByRole('button', { name: '加入候补' }).click()
  await expect(python.locator('.jw-course__state--waitlist')).toContainText('候补第')
  await expect(python.getByRole('button', { name: '退出候补' })).toBeVisible()
  const waitlistChip = page.locator('.chip', { hasText: '候补中' })
  await expect(waitlistChip.locator('.chip__count')).toHaveText('1')

  await page.reload()
  const pythonAfterReload = page.locator('.jw-course', { hasText: 'Python 程序设计' })
  await expect(pythonAfterReload.getByRole('button', { name: '退出候补' })).toBeVisible()
  await expect(page.locator('.chip', { hasText: '候补中' }).locator('.chip__count')).toHaveText('1')

  await page.locator('.chip', { hasText: '候补中' }).click()
  await expect(page.locator('.jw-course')).toHaveCount(1)
  await expect(page.locator('.jw-course')).toContainText('Python 程序设计')
  await pythonAfterReload.getByRole('button', { name: '退出候补' }).click()
  await expect(page.locator('.empty-state')).toBeVisible()

  await page.getByRole('button', { name: '重置筛选条件' }).click()
  const pythonReset = page.locator('.jw-course', { hasText: 'Python 程序设计' })
  await expect(pythonReset.getByRole('button', { name: '加入候补' })).toBeVisible()
  await page.reload()
  await expect(page.locator('.jw-course', { hasText: 'Python 程序设计' }).getByRole('button', { name: '加入候补' })).toBeVisible()
})

test('J6：培养方案模块展开课程清单并标记已修、在修与学分缺口', async ({ page }) => {
  await loginDefault(page)
  await page.goto('/jwxt/profile')

  const plan = page.getByRole('region', { name: '培养方案进度' })
  await expect(plan).toBeVisible()
  const modules = plan.locator('.jw-plan__module')
  await expect(modules).toHaveCount(4)

  const first = modules.first()
  await expect(first.locator('summary')).toContainText('通识教育课程')
  await expect(first.locator('summary')).toContainText('还差 5.5 学分')
  await first.locator('summary').click()
  await expect(first.locator('.jw-plan__warn')).toContainText('距离模块要求还差 5.5 学分')
  await expect(first.locator('.jw-plan__course-head')).toContainText('课程清单（节选 10 门）')

  const courses = first.locator('.jw-plan__courses li')
  await expect(courses).toHaveCount(10)
  await expect(courses.filter({ hasText: '大学英语（一）' })).toContainText('已修')
  await expect(courses.filter({ hasText: '大学英语（四）' })).toContainText('在修')
  await expect(courses.filter({ hasText: '马克思主义基本原理' })).toContainText('在修')

  const core = modules.nth(2)
  await expect(core.locator('summary')).toContainText('专业核心课程')
  await core.locator('summary').click()
  await expect(core.locator('.jw-plan__courses li', { hasText: '水资源规划与管理' })).toContainText('未修')
})