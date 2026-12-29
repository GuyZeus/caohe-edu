import { expect, test } from '@playwright/test'

test('Q3：主视觉使用多尺寸 WebP，保留 JPG 回退与原始宽高', async ({ page }) => {
  await page.goto('/')
  const hero = page.locator('.home-hero__img')
  await expect(hero).toBeVisible()
  await expect
    .poll(() => hero.evaluate((el) => (el as HTMLImageElement).currentSrc))
    .toMatch(/hero-campus-\d+-[^/]+\.webp$/)

  const info = await hero.evaluate((el) => {
    const img = el as HTMLImageElement
    const source = img.closest('picture')?.querySelector('source[type="image/webp"]')
    return {
      width: img.getAttribute('width'),
      height: img.getAttribute('height'),
      src: img.getAttribute('src') ?? '',
      srcset: source?.getAttribute('srcset') ?? '',
      sizes: source?.getAttribute('sizes') ?? '',
    }
  })

  expect(info.width).toBe('1600')
  expect(info.height).toBe('900')
  expect(info.src).toMatch(/hero-campus-.*\.jpg$/)
  expect(info.srcset).toContain('480w')
  expect(info.srcset).toContain('960w')
  expect(info.srcset).toContain('1600w')
  expect(info.srcset).toContain('.webp')
  expect(info.sizes).toBe('100vw')
})

test('Q4：首屏只加载首页 chunk，hover 时预取目标页面 chunk 且不重复请求', async ({ page }) => {
  const pageChunks: string[] = []
  page.on('request', (request) => {
    const match = request.url().match(/\/assets\/([^/]+\.js)$/)
    if (match) pageChunks.push(match[1])
  })

  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1, name: '漕河大学' })).toBeVisible()
  await page.waitForLoadState('networkidle')

  const schoolsRequests = () => pageChunks.filter((name) => name.startsWith('Schools-'))
  expect(schoolsRequests()).toHaveLength(0)

  const prefetched = page.waitForRequest((request) => /\/assets\/Schools-[^/]+\.js$/.test(request.url()), {
    timeout: 5000,
  })
  const link = page.getByRole('navigation', { name: '主导航' }).getByRole('link', { name: '院系设置' })
  await link.hover()
  await prefetched

  await link.click()
  await expect(page).toHaveURL(/\/schools$/)
  await expect(page.getByRole('heading', { level: 1, name: '院系设置' })).toBeVisible()
  expect(schoolsRequests()).toHaveLength(1)
})