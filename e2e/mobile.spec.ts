import { expect, test } from '@playwright/test'

test('移动端：抽屉导航可打开、跳转并自动关闭', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: '打开导航菜单' }).click()

  const drawer = page.locator('#mobile-drawer')
  await expect(drawer).toBeVisible()
  await drawer.getByRole('link', { name: '学校概况' }).click()

  await expect(page).toHaveURL(/\/about$/)
  await expect(drawer).not.toBeVisible()
  await expect(page.getByRole('heading', { level: 1, name: '学校概况' })).toBeVisible()
})