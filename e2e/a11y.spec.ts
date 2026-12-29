import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

// 无障碍审计只关注 DOM / 样式，屏蔽 Service Worker 避免预缓存干扰测量；
// 开启减弱动态效果，避免滚动驱动的 reveal 动画处于中间透明度时干扰对比度测量
test.use({ serviceWorkers: 'block', reducedMotion: 'reduce' })
test.describe.configure({ timeout: 120_000 })

const PUBLIC_ROUTES = [
  '/',
  '/about',
  '/schools',
  '/schools/water',
  '/admissions',
  '/news',
  '/news/water-ecology-forum-2026',
  '/campus',
]

const JWXT_ROUTES = ['/jwxt', '/jwxt/courses', '/jwxt/schedule', '/jwxt/exams', '/jwxt/grades', '/jwxt/profile']

async function expectNoAxeViolations(page: Page, label: string) {
  await page.waitForTimeout(200)
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
    .analyze()
  const summary = results.violations
    .map((violation) => {
      const targets = violation.nodes
        .slice(0, 4)
        .map((node) => node.target.join(' '))
        .join(', ')
      return `${violation.id} (${violation.impact}): ${targets}`
    })
    .join('\n')
  expect(results.violations, `${label} 存在无障碍违规：\n${summary}`).toEqual([])
}

for (const theme of ['light', 'dark'] as const) {
  test(`W5：axe 自动化审计覆盖官网与教务（${theme === 'light' ? '浅色' : '深色'}主题）`, async ({ page }) => {
    await page.goto('/')
    await page.evaluate((value) => {
      localStorage.setItem('caohe.theme.v1', value)
      localStorage.removeItem('caohe.jwxt.session.v1')
      localStorage.removeItem('caohe.jwxt.selected.v1')
      localStorage.removeItem('caohe.jwxt.selected.v1.2024010101')
      localStorage.removeItem('caohe.jwxt.waitlist.v1.2024010101')
      localStorage.removeItem('caohe.jwxt.round.v1')
    }, theme)

    for (const route of PUBLIC_ROUTES) {
      await page.goto(route)
      await expect(page.locator('main h1').first()).toBeVisible()
      await expectNoAxeViolations(page, `${theme} ${route}`)

      if (route === '/campus') {
        await page.locator('.gallery-tile').first().click()
        const lightbox = page.locator('dialog.lightbox[open]')
        await expect(lightbox).toBeVisible()
        await expectNoAxeViolations(page, `${theme} /campus lightbox`)
        await page.keyboard.press('Escape')
        await expect(lightbox).toBeHidden()
      }
    }

    await page.goto('/this-page-does-not-exist')
    await expect(page.locator('main h1').first()).toBeVisible()
    await expectNoAxeViolations(page, `${theme} NotFound`)

    await page.goto('/jwxt/login')
    await expect(page.getByRole('heading', { level: 2, name: '学生登录' })).toBeVisible()
    await expectNoAxeViolations(page, `${theme} /jwxt/login`)

    await page.getByRole('button', { name: '填入演示账号' }).click()
    await page.getByRole('button', { name: '登录教务系统' }).click()
    await expect(page).toHaveURL(/\/jwxt$/)
    await expect(page.getByRole('navigation', { name: '教务系统导航' })).toBeVisible()

    for (const route of JWXT_ROUTES) {
      if (route !== '/jwxt') await page.goto(route)
      await expect(page.locator('#jw-main h1').first()).toBeVisible()
      await expectNoAxeViolations(page, `${theme} ${route}`)
    }
  })
}

test('W5：跳过导航、路由焦点管理、灯箱与退选弹窗的键盘闭环', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1, name: '漕河大学' })).toBeVisible()

  // 跳转链接：首个 Tab 即可达，回车跳到主内容区
  await page.keyboard.press('Tab')
  const skipLink = page.getByRole('link', { name: '跳过导航，直达正文' })
  await expect(skipLink).toBeFocused()
  await expect(skipLink).toBeVisible()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/#main-content$/)
  await expect(page.locator('#main-content')).toBeInViewport()

  // 路由切换后焦点移到新页面一级标题
  await page.getByRole('navigation', { name: '主导航' }).getByRole('link', { name: '院系设置' }).click()
  await expect(page).toHaveURL(/\/schools$/)
  const schoolsHeading = page.getByRole('heading', { level: 1, name: '院系设置' })
  await expect(schoolsHeading).toBeVisible()
  await expect(schoolsHeading).toBeFocused()

  // 灯箱：打开后焦点进入弹窗、Tab 循环留在弹窗内、方向键切换、Esc 关闭并归还焦点
  await page.goto('/campus')
  const firstTile = page.locator('.gallery-tile').first()
  await firstTile.focus()
  await page.keyboard.press('Enter')
  const lightbox = page.locator('dialog.lightbox[open]')
  await expect(lightbox).toBeVisible()
  const closeButton = lightbox.getByRole('button', { name: '关闭图片查看' })
  const nextButton = lightbox.getByRole('button', { name: '下一张' })
  await expect(closeButton).toBeFocused()
  await expect(lightbox.locator('.lightbox__loc')).toContainText('01 /')

  await page.keyboard.press('Shift+Tab')
  await expect(nextButton).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(closeButton).toBeFocused()

  await page.keyboard.press('ArrowRight')
  await expect(lightbox.locator('.lightbox__loc')).toContainText('02 /')
  await page.keyboard.press('Escape')
  await expect(lightbox).toBeHidden()
  await expect(firstTile).toBeFocused()

  // 退选确认弹窗：默认聚焦「再想想」，Tab 到「确认退选」，Esc 关闭并归还焦点
  await page.goto('/jwxt/login')
  await page.getByRole('button', { name: '填入演示账号' }).click()
  await page.getByRole('button', { name: '登录教务系统' }).click()
  await expect(page).toHaveURL(/\/jwxt$/)
  await page.goto('/jwxt/courses')
  const dropButton = page.getByRole('button', { name: '退选', exact: true }).first()
  await dropButton.click()
  const dropDialog = page.locator('dialog.jw-dialog[open]')
  await expect(dropDialog).toBeVisible()
  await expect(dropDialog.getByRole('button', { name: '再想想' })).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(dropDialog.getByRole('button', { name: '确认退选' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(dropDialog).toBeHidden()
  await expect(dropButton).toBeFocused()
})
