import { expect, test } from '@playwright/test'
import { DEFAULT_TITLE, OG_IMAGE_ALT, SITE_ORIGIN } from '../src/lib/seo'

const EXPECTED_CANONICAL = (path: string) => (path === '/' ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${path}`)

test('D2：构建期预渲染全部公开路由并生成 sitemap / robots / 分享图', async ({ request }) => {
  const sitemapResponse = await request.get('/sitemap.xml')
  expect(sitemapResponse.status()).toBe(200)
  expect(sitemapResponse.headers()['content-type']).toContain('xml')
  const sitemap = await sitemapResponse.text()
  expect(sitemap).toContain('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">')
  const locations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1])
  expect(locations).toHaveLength(33)
  expect(new Set(locations).size).toBe(33)
  expect(locations).toContain(`${SITE_ORIGIN}/`)
  expect(locations).toContain(`${SITE_ORIGIN}/schools/water`)
  expect(locations).toContain(`${SITE_ORIGIN}/news/water-ecology-forum-2026`)
  expect(locations.some((location) => location.includes('/jwxt'))).toBe(false)

  for (const location of locations) {
    const path = new URL(location).pathname
    // Vite preview 对无扩展名路径走 SPA 回退，直接按静态产物目录形式（带尾斜杠）验证预渲染文件
    const previewPath = path === '/' ? '/' : `${path.replace(/\/+$/, '')}/`
    const response = await request.get(previewPath)
    expect(response.status(), `${previewPath} 应可访问`).toBe(200)
    const html = await response.text()
    expect(html, `${previewPath} 应含预渲染根节点`).toContain('<div id="root">')
    expect(html, `${previewPath} 应含预渲染内容`).toMatch(/<h1[\s>]/)
    expect(html, `${previewPath} 应含 canonical`).toContain(`rel="canonical" href="${location}"`)
    expect(html, `${previewPath} 应含 OG 卡片`).toContain('property="og:title"')
  }

  const waterHtml = await (await request.get('/schools/water/')).text()
  expect(waterHtml).toContain('水利与环境学院')
  expect(waterHtml).toContain('application/ld+json')
  expect(waterHtml).toContain('"@type":"CollegeOrUniversity"')
  expect(waterHtml).toContain('"@type":"BreadcrumbList"')
  expect(waterHtml).toMatch(/property="og:image" content="https:\/\/guyzeus\.github\.io\/assets\/.+\.(?:jpg|webp)"/)

  const newsHtml = await (await request.get('/news/water-ecology-forum-2026/')).text()
  expect(newsHtml).toContain('2026 漕河水资源与生态治理论坛在校举行')
  expect(newsHtml).toContain('"@type":"NewsArticle"')
  expect(newsHtml).toContain('property="article:published_time"')
  expect(newsHtml).toContain('property="article:section"')
  expect(newsHtml).toContain(`rel="canonical" href="${SITE_ORIGIN}/news/water-ecology-forum-2026"`)

  const homeHtml = await (await request.get('/')).text()
  expect(homeHtml).toContain(`<title>${DEFAULT_TITLE}</title>`)
  expect(homeHtml).toContain(`rel="canonical" href="${EXPECTED_CANONICAL('/')}"`)
  expect(homeHtml).toContain('"@type":"WebSite"')
  expect(homeHtml).toContain('"@type":"CollegeOrUniversity"')
  expect(homeHtml).toContain(`property="og:image:alt" content="${OG_IMAGE_ALT}"`)
  expect(homeHtml).toContain('name="theme-color"')

  const robots = await (await request.get('/robots.txt')).text()
  expect(robots).toContain('User-agent: *')
  expect(robots).toContain('Allow: /')
  expect(robots).toContain('Disallow: /jwxt/')
  expect(robots).toContain(`Sitemap: ${SITE_ORIGIN}/sitemap.xml`)

  const manifestResponse = await request.get('/manifest.webmanifest')
  expect(manifestResponse.status()).toBe(200)
  const manifest = (await manifestResponse.json()) as {
    name: string
    display: string
    start_url: string
    theme_color: string
    icons: Array<{ src: string; sizes: string; purpose?: string }>
  }
  expect(manifest.name).toBe('漕河大学')
  expect(manifest.display).toBe('standalone')
  expect(manifest.start_url).toBe('./')
  expect(manifest.theme_color).toBe('#072832')
  expect(manifest.icons.map((icon) => `${icon.sizes}:${icon.purpose}`)).toEqual([
    '192x192:any',
    '512x512:any',
    '512x512:maskable',
  ])
  for (const icon of manifest.icons) {
    const iconResponse = await request.get(`/${icon.src}`)
    expect(iconResponse.status(), icon.src).toBe(200)
    expect(iconResponse.headers()['content-type']).toContain('image/png')
    expect((await iconResponse.body()).byteLength).toBeGreaterThan(1000)
  }

  const ogImage = await request.get('/og-image.jpg')
  expect(ogImage.status()).toBe(200)
  expect(ogImage.headers()['content-type']).toContain('image/jpeg')
  expect((await ogImage.body()).byteLength).toBeGreaterThan(50_000)

  const shell = await (await request.get('/404.html')).text()
  expect(shell).toContain('<div id="root"></div>')
  expect(shell).not.toContain('home-hero')
})

test('D2：SPA 路由切换同步标题、canonical、Open Graph 与 JSON-LD', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveTitle(DEFAULT_TITLE)
  const canonical = page.locator('link[rel="canonical"]')
  await expect(canonical).toHaveAttribute('href', EXPECTED_CANONICAL('/'))
  await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content', 'website')
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', `${SITE_ORIGIN}/og-image.jpg`)
  const homeLd = JSON.parse((await page.locator('script[data-seo-jsonld]').textContent()) ?? '[]') as Array<{
    '@type': string
  }>
  expect(homeLd.map((item) => item['@type'])).toEqual(['WebSite', 'CollegeOrUniversity'])

  await page.getByRole('navigation', { name: '主导航' }).getByRole('link', { name: '新闻中心' }).click()
  await expect(page).toHaveURL(/\/news$/)
  await expect(page).toHaveTitle('新闻中心 · 漕河大学')
  await expect(canonical).toHaveAttribute('href', EXPECTED_CANONICAL('/news'))
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', '新闻中心 · 漕河大学')

  await page.locator('.news-card__title a').first().click()
  await expect(page.locator('article.news-article h1')).toBeVisible()
  const detailPath = new URL(page.url()).pathname
  await expect(page).toHaveTitle(/· 漕河大学$/)
  await expect(canonical).toHaveAttribute('href', EXPECTED_CANONICAL(detailPath))
  await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content', 'article')
  await expect(page.locator('meta[property="article:published_time"]')).toHaveCount(1)
  await expect(page.locator('meta[property="article:section"]')).toHaveCount(1)
  expect(await page.locator('meta[property="og:image"]').getAttribute('content')).toMatch(
    /^https:\/\/guyzeus\.github\.io\/assets\/.+/,
  )
  const articleLd = JSON.parse((await page.locator('script[data-seo-jsonld]').textContent()) ?? '[]') as Array<{
    '@type': string
  }>
  expect(articleLd.map((item) => item['@type'])).toEqual(['NewsArticle', 'BreadcrumbList'])

  await page.goto('/schools/water')
  await expect(page).toHaveTitle('水利与环境学院 · 漕河大学')
  await expect(canonical).toHaveAttribute('href', EXPECTED_CANONICAL('/schools/water'))
  await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content', 'website')
  await expect(page.locator('meta[property="article:published_time"]')).toHaveCount(0)
  expect(await page.locator('meta[property="og:image"]').getAttribute('content')).toMatch(
    /^https:\/\/guyzeus\.github\.io\/assets\/.+/,
  )
  const collegeLd = JSON.parse((await page.locator('script[data-seo-jsonld]').textContent()) ?? '[]') as Array<{
    '@type': string
  }>
  expect(collegeLd.map((item) => item['@type'])).toEqual(['CollegeOrUniversity', 'BreadcrumbList'])
  await expect(page.locator('script[data-seo-jsonld]')).toHaveCount(1)

  await page.goto('/about')
  await expect(page).toHaveTitle('学校概况 · 漕河大学')
  await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content', 'website')
  await expect(page.locator('meta[property="article:published_time"]')).toHaveCount(0)
  await expect(page.locator('meta[property="article:section"]')).toHaveCount(0)
})
