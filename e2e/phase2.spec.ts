import { expect, test, type Page } from '@playwright/test'

async function loginViaUi(page: Page) {
  await page.goto('/jwxt/login')
  await page.getByRole('button', { name: '填入演示账号' }).click()
  await page.getByRole('button', { name: '登录教务系统' }).click()
  await expect(page).toHaveURL(/\/jwxt$/)
}

test('W1：Ctrl+K 打开全局搜索，键盘选择并跳转新闻详情', async ({ page }) => {
  await page.goto('/')
  await page.keyboard.press('Control+k')

  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  const input = dialog.getByRole('combobox', { name: '搜索关键词' })
  await expect(input).toBeFocused()

  await input.fill('高等数学（三）')
  const firstOption = dialog.getByRole('option').first()
  await expect(firstOption).toContainText('课程')
  await expect(firstOption).toContainText('高等数学（三）')

  await input.fill('期末考试安排')
  await expect(dialog.getByRole('option').first()).toContainText('期末考试安排')
  await input.press('ArrowDown')
  await input.press('Enter')

  await expect(page).toHaveURL(/\/news\/final-exam-arrangement$/)
  await expect(page.getByRole('heading', { level: 1, name: /期末考试安排的通知/ })).toBeVisible()

  await page.keyboard.press('Control+k')
  await expect(dialog).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
})

test('J2：课表导出 .ics 与打印视图', async ({ page }) => {
  await loginViaUi(page)
  await page.goto('/jwxt/schedule')

  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: '导出 .ics' }).click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toBe('caohe-schedule-2026-2027-1.ics')
  expect(await download.failure()).toBeNull()
  const filePath = await download.path()
  expect(filePath).not.toBeNull()

  await page.evaluate(() => {
    const target = window as typeof window & { __printed?: number }
    target.__printed = 0
    window.print = () => {
      target.__printed = (target.__printed ?? 0) + 1
    }
  })
  await page.getByRole('button', { name: '打印课表' }).click()
  expect(await page.evaluate(() => (window as typeof window & { __printed?: number }).__printed)).toBe(1)

  await page.emulateMedia({ media: 'print' })
  await expect(page.locator('.jw-print-head')).toBeVisible()
  await expect(page.locator('.jw-schedule__tools')).toBeHidden()
  await page.emulateMedia({ media: 'screen' })
  await expect(page.locator('.jw-schedule__tools').getByRole('link', { name: '考试安排' })).toBeVisible()
})

test('J3：成绩查询展示 GPA 趋势、学分构成与成绩分布', async ({ page }) => {
  await loginViaUi(page)
  await page.goto('/jwxt/grades')

  const insights = page.getByRole('region', { name: '学习分析' })
  await expect(insights).toBeVisible()
  await expect(insights.getByRole('img', { name: /学期 GPA 趋势/ })).toBeVisible()
  await expect(insights.getByRole('list', { name: '各学期绩点与学分' }).locator('li')).toHaveCount(4)
  await expect(insights.getByRole('list', { name: '学分构成明细' }).locator('li')).toHaveCount(2)
  await expect(insights.getByRole('list', { name: '学分构成明细' })).toContainText('必修')
  await expect(insights.getByRole('list', { name: '学分构成明细' })).toContainText('限选')
  await expect(insights.getByRole('list', { name: '成绩分布柱状图' }).locator('li')).toHaveCount(5)

  await page.getByLabel('学期', { exact: true }).selectOption('2024-2025-1')
  await expect(insights.locator('.jw-trend-legend li.is-active')).toContainText('24/25-1')
  await page.getByLabel('学期', { exact: true }).selectOption('all')
  await expect(page.getByLabel('学期', { exact: true })).toHaveValue('all')
})

test('J4：考试安排展示时间 / 考场 / 座位号并与选课、概览待办联动', async ({ page }) => {
  await loginViaUi(page)

  const todo = page.getByRole('link', { name: /期末考试安排已公布/ })
  await expect(todo).toHaveAttribute('href', '/jwxt/exams')
  await page.getByRole('navigation', { name: '教务系统导航' }).getByRole('link', { name: '考试安排' }).click()

  await expect(page).toHaveURL(/\/jwxt\/exams$/)
  await expect(page.getByRole('heading', { level: 1, name: '考试安排' })).toBeVisible()
  await expect(page.locator('.jw-page-head__sub')).toContainText('共 9 场考试')
  const items = page.locator('.jw-exam-item')
  await expect(items).toHaveCount(9)
  const first = items.first()
  await expect(first).toContainText('大学体育（四）')
  await expect(first).toContainText('09:00')
  await expect(first).toContainText('体育馆 一层考场')
  await expect(first).toContainText('07 号')
  await expect(page.getByRole('note').getByRole('link')).toHaveAttribute('href', '/news/final-exam-arrangement')

  await page.getByRole('navigation', { name: '教务系统导航' }).getByRole('link', { name: '选课中心' }).click()
  const card = page.locator('.jw-course', { hasText: '水资源规划与管理' })
  await card.getByRole('button', { name: '选课', exact: true }).click()
  await page.getByRole('navigation', { name: '教务系统导航' }).getByRole('link', { name: '考试安排' }).click()
  await expect(page.locator('.jw-page-head__sub')).toContainText('共 10 场考试')
  await expect(page.locator('.jw-exam-item', { hasText: '水资源规划与管理' })).toBeVisible()
})

test('D4：三态主题切换、持久化并同步 color-scheme', async ({ page }) => {
  await page.goto('/')
  const switcher = page.locator('.footer-bottom__meta').getByRole('group', { name: '外观主题' })
  await expect(switcher).toBeVisible()
  const meta = page.locator('meta[name="color-scheme"]')

  await switcher.getByRole('button', { name: '深色' }).click()
  await expect(switcher.getByRole('button', { name: '深色' })).toHaveAttribute('aria-pressed', 'true')
  await expect(meta).toHaveAttribute('content', 'dark')
  expect(await page.evaluate(() => localStorage.getItem('caohe.theme.v1'))).toBe('dark')

  await page.reload()
  await expect(meta).toHaveAttribute('content', 'dark')
  await expect(switcher.getByRole('button', { name: '深色' })).toHaveAttribute('aria-pressed', 'true')

  await switcher.getByRole('button', { name: '浅色' }).click()
  await expect(meta).toHaveAttribute('content', 'light')
  expect(await page.evaluate(() => localStorage.getItem('caohe.theme.v1'))).toBe('light')

  await switcher.getByRole('button', { name: '跟随系统' }).click()
  await expect(meta).toHaveAttribute('content', 'light dark')
  expect(await page.evaluate(() => localStorage.getItem('caohe.theme.v1'))).toBeNull()
})