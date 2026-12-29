import { expect, test, type Page } from '@playwright/test'
import { demoStudent } from '../src/data/student'

async function loginViaUi(page: Page) {
  await page.goto('/jwxt/login')
  await page.getByRole('button', { name: '填入演示账号' }).click()
  await page.getByRole('button', { name: '登录教务系统' }).click()
  await expect(page).toHaveURL(/\/jwxt$/)
}

test('官网主导航：首页 → 院系设置 → 新闻中心 → 新闻详情', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1, name: '漕河大学' })).toBeVisible()

  const mainNav = page.getByRole('navigation', { name: '主导航' })
  await mainNav.getByRole('link', { name: '院系设置' }).click()
  await expect(page).toHaveURL(/\/schools$/)
  await expect(page.getByRole('heading', { level: 1, name: '院系设置' })).toBeVisible()

  await mainNav.getByRole('link', { name: '新闻中心' }).click()
  await expect(page).toHaveURL(/\/news$/)
  await expect(page.getByRole('heading', { level: 1, name: '新闻中心' })).toBeVisible()

  const firstNews = page.locator('.news-card__title a').first()
  const href = await firstNews.getAttribute('href')
  expect(href).toMatch(/^\/news\/.+/)
  await firstNews.click()
  await expect(page).toHaveURL(new RegExp(`${href?.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`))
  await expect(page.locator('article.news-article h1')).toBeVisible()
  await expect(page.getByText('配图为 AI 生成的演示图片')).toBeVisible()
})

test('教务登录：错误密码被拒绝，演示账号登录成功', async ({ page }) => {
  await page.goto('/jwxt/login')
  await page.getByLabel('学号').fill(demoStudent.id)
  await page.getByLabel('密码', { exact: true }).fill('wrong-password')
  await page.getByRole('button', { name: '登录教务系统' }).click()
  await expect(page.getByRole('alert')).toContainText('学号或密码不正确')

  await page.getByRole('button', { name: '填入演示账号' }).click()
  await page.getByRole('button', { name: '登录教务系统' }).click()
  await expect(page).toHaveURL(/\/jwxt$/)
  await expect(page.getByRole('navigation', { name: '教务系统导航' })).toBeVisible()
  await expect(page.getByText(demoStudent.name).first()).toBeVisible()
})

test('选课 → 刷新保持 → 退选 → 刷新保持', async ({ page }) => {
  await loginViaUi(page)
  await page.goto('/jwxt/courses')
  const summary = page.locator('.jw-courses__summary strong')
  await expect(summary).toContainText('已选 9 门 · 24 / 28 学分')

  const card = page.locator('.jw-course', { hasText: '水资源规划与管理' })
  await card.getByRole('button', { name: '选课', exact: true }).click()
  await expect(summary).toContainText('已选 10 门 · 26.5 / 28 学分')
  await expect(card.getByRole('button', { name: '退选', exact: true })).toBeVisible()

  await page.reload()
  await expect(summary).toContainText('已选 10 门 · 26.5 / 28 学分')
  await expect(card.getByRole('button', { name: '退选', exact: true })).toBeVisible()

  await card.getByRole('button', { name: '退选', exact: true }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  await expect(dialog).toContainText('确认退选课程？')
  await dialog.getByRole('button', { name: '确认退选' }).click()
  await expect(summary).toContainText('已选 9 门 · 24 / 28 学分')
  await expect(card.getByRole('button', { name: '选课', exact: true })).toBeVisible()

  await page.reload()
  await expect(summary).toContainText('已选 9 门 · 24 / 28 学分')
  await expect(card.getByRole('button', { name: '选课', exact: true })).toBeVisible()
})

test('课表切换周次：全部 / 1–8 周 / 9–16 周', async ({ page }) => {
  await loginViaUi(page)
  await page.goto('/jwxt/schedule')
  await expect(page.getByRole('heading', { level: 1, name: '我的课表' })).toBeVisible()

  const group = page.getByRole('group', { name: '按周次筛选课表' })
  const caption = page.locator('.jw-schedule__table caption')
  await expect(group.getByRole('button', { name: '全部周次' })).toHaveAttribute('aria-pressed', 'true')
  await expect(caption).toContainText('（全部周次）')

  await group.getByRole('button', { name: '1–8 周' }).click()
  await expect(group.getByRole('button', { name: '1–8 周' })).toHaveAttribute('aria-pressed', 'true')
  await expect(caption).toContainText('（1–8 周）')

  await group.getByRole('button', { name: '9–16 周' }).click()
  await expect(group.getByRole('button', { name: '9–16 周' })).toHaveAttribute('aria-pressed', 'true')
  await expect(caption).toContainText('（9–16 周）')

  await group.getByRole('button', { name: '全部周次' }).click()
  await expect(caption).toContainText('（全部周次）')
})

test('退出登录后访问教务页面会回到登录页', async ({ page }) => {
  await loginViaUi(page)
  await page.getByRole('button', { name: '退出登录' }).click()
  await expect(page).toHaveURL(/\/jwxt\/login/)

  await page.goto('/jwxt/courses')
  await expect(page).toHaveURL(/\/jwxt\/login\?from=%2Fjwxt%2Fcourses/)
  await expect(page.getByRole('heading', { level: 2, name: '学生登录' })).toBeVisible()
})