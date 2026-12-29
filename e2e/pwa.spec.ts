import { expect, test } from '@playwright/test'

test.describe.configure({ timeout: 90_000 })

async function waitForActivatedWorker(page: import('@playwright/test').Page) {
  await expect
    .poll(
      () =>
        page.evaluate(async () => {
          const registration = await navigator.serviceWorker.ready
          return registration.active?.state ?? 'none'
        }),
      { timeout: 20_000 },
    )
    .toBe('activated')
}

test('D3：Manifest 与 Service Worker 注册，预缓存应用外壳', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute('href', '/manifest.webmanifest')
  await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute('href', '/icons/apple-touch-icon.png')

  await waitForActivatedWorker(page)
  const ready = await page.evaluate(async () => {
    const registration = await navigator.serviceWorker.ready
    return {
      scope: registration.scope,
      active: registration.active?.scriptURL ?? '',
      state: registration.active?.state ?? '',
    }
  })
  expect(ready.active).toMatch(/\/sw\.js$/)
  expect(ready.state).toBe('activated')
  expect(ready.scope).toBe('http://127.0.0.1:4173/')

  const cached = await page.evaluate(async () => {
    const names = await caches.keys()
    const precacheName = names.find((name) => name.startsWith('caohe-precache-'))
    const requests = precacheName ? await (await caches.open(precacheName)).keys() : []
    return { names, precacheName, urls: requests.map((request) => new URL(request.url).pathname) }
  })
  expect(cached.precacheName).toBeTruthy()
  expect(cached.urls).toContain('/')
  expect(cached.urls).toContain('/app-shell.html')
  expect(cached.urls).toContain('/manifest.webmanifest')
  expect(cached.urls).toContain('/icons/icon-192.png')
  expect(cached.urls).toContain('/icons/icon-512.png')
  expect(cached.urls).toContain('/icons/icon-maskable-512.png')
  expect(cached.urls.some((url) => /^\/assets\/index-.+\.js$/.test(url))).toBe(true)
  expect(cached.urls.some((url) => /^\/assets\/index-.+\.css$/.test(url))).toBe(true)
  // 懒加载路由 chunk 不应在安装阶段被全量预缓存
  expect(cached.urls.some((url) => /\/assets\/NewsDetail-/.test(url))).toBe(false)

  await page.reload()
  await expect(page.getByRole('heading', { level: 1, name: '漕河大学' })).toBeVisible()
  expect(await page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true)
})

test('D3：离线可重新加载已访问的新闻详情，并可继续浏览已访问首页', async ({ page, context }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1, name: '漕河大学' })).toBeVisible()
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  await page.reload()
  await expect(page.getByRole('heading', { level: 1, name: '漕河大学' })).toBeVisible()
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true)

  // 在线访问新闻详情，让页面响应与懒加载 chunk 进入运行时缓存
  await page.locator('.news-card__title a').first().click()
  const articleHeading = page.locator('article.news-article h1')
  await expect(articleHeading).toBeVisible()
  const articleTitle = (await articleHeading.textContent())?.trim() ?? ''
  expect(articleTitle.length).toBeGreaterThan(0)
  await page.waitForLoadState('networkidle')

  await context.setOffline(true)
  try {
    await page.reload({ waitUntil: 'domcontentloaded' })
    await expect(page.locator('article.news-article h1')).toBeVisible()
    await expect(page.locator('article.news-article h1')).toHaveText(articleTitle)

    // 离线客户端路由回到已访问过的首页
    await page.locator('.mainbar .brand').click()
    await expect(page.getByRole('heading', { level: 1, name: '漕河大学' })).toBeVisible()
  } finally {
    await context.setOffline(false)
  }
})

test('D3：离线访问从未打开过的路由时回退到应用外壳而非浏览器错误页', async ({ page, context }) => {
  await page.goto('/')
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  await page.reload()
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true)
  await page.waitForLoadState('networkidle')

  await context.setOffline(true)
  try {
    await page.goto('/campus', { waitUntil: 'domcontentloaded' })
    // 应用外壳能启动并进入 React 错误边界（而不是浏览器离线错误页）；
    // 未访问过的懒加载 chunk 没有缓存，由根错误边界给出友好提示
    const rootError = page.getByRole('alert')
    await expect(rootError).toBeVisible()
    await expect(rootError.getByRole('heading', { level: 1 })).toContainText('页面资源没有加载成功')
    await expect(rootError.getByRole('button', { name: '重新加载页面' })).toBeVisible()
    await expect(rootError.getByRole('link', { name: '返回首页' })).toBeVisible()
  } finally {
    await context.setOffline(false)
  }
})
