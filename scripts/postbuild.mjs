import { createHash } from 'node:crypto'
import { createServer } from 'node:http'
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { dirname, extname, join, resolve } from 'node:path'
import { chromium } from '@playwright/test'

const root = resolve(import.meta.dirname, '..')
const dist = resolve(root, 'dist')
const shell = readFileSync(join(dist, 'index.html'), 'utf8')

function normalizeBase(raw) {
  const value = (raw ?? '').trim()
  if (!value || value === '/') return '/'
  const withLeading = value.startsWith('/') ? value : `/${value}`
  return withLeading.endsWith('/') ? withLeading : `${withLeading}/`
}

function normalizeOrigin(raw) {
  const value = (raw ?? '').trim()
  if (!value) return 'https://guyzeus.github.io'
  try {
    return new URL(value).origin
  } catch {
    return value.replace(/\/+$/, '')
  }
}

const base = normalizeBase(process.env.VITE_BASE)
const origin = normalizeOrigin(process.env.VITE_SITE_URL)
const siteUrl = `${origin}${base}`
const lastmod = new Date().toISOString().slice(0, 10)

function extractAll(relativeFile, pattern) {
  const source = readFileSync(resolve(root, relativeFile), 'utf8')
  const values = []
  for (const match of source.matchAll(pattern)) values.push(match[1])
  return [...new Set(values)]
}

const collegeSlugs = extractAll('src/data/colleges.ts', /^\s+slug:\s*'([^']+)'/gm)
const newsIds = extractAll('src/data/news.ts', /^\s+id:\s*'([^']+)'/gm)
if (collegeSlugs.length === 0) throw new Error('未找到学院 slug，无法生成预渲染路由')
if (newsIds.length === 0) throw new Error('未找到新闻 id，无法生成预渲染路由')

const staticRoutes = ['/', '/about', '/schools', '/admissions', '/news', '/campus']
const collegeRoutes = collegeSlugs.map((slug) => `/schools/${slug}`)
const newsRoutes = newsIds.map((id) => `/news/${id}`)
const prerenderRoutes = [...staticRoutes, ...collegeRoutes, ...newsRoutes]

function routeToCanonical(route) {
  return route === '/' ? siteUrl : `${siteUrl}${route.replace(/^\/+/, '')}`
}

function routeToLocalUrl(route) {
  return `${localOrigin}${base}${route === '/' ? '' : route.replace(/^\/+/, '')}`
}

function escapeXml(value) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

/* ---------- 1. 保留原始 SPA 外壳：404 与离线导航回退 ---------- */
writeFileSync(join(dist, '404.html'), shell)
writeFileSync(join(dist, 'app-shell.html'), shell)

/* ---------- 2. 本地静态服务器 + Playwright 构建期预渲染 ---------- */
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
}

let localOrigin = ''
const server = createServer((req, res) => {
  const url = new URL(req.url ?? '/', 'http://127.0.0.1')
  let pathname = decodeURIComponent(url.pathname)
  if (base !== '/' && pathname.startsWith(base)) pathname = `/${pathname.slice(base.length)}`
  else if (base !== '/' && pathname === base.slice(0, -1)) pathname = '/'
  const candidate = resolve(dist, `.${pathname}`)
  if (candidate.startsWith(dist) && existsSync(candidate) && statSync(candidate).isFile()) {
    res.writeHead(200, {
      'content-type': MIME[extname(candidate).toLowerCase()] ?? 'application/octet-stream',
      'cache-control': 'no-store',
    })
    res.end(readFileSync(candidate))
    return
  }
  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' })
  res.end(shell)
})

await new Promise((resolveListen) => server.listen(0, '127.0.0.1', resolveListen))
localOrigin = `http://127.0.0.1:${server.address().port}`

const browser = await chromium.launch()
const context = await browser.newContext({
  viewport: { width: 1280, height: 900 },
  serviceWorkers: 'block',
  reducedMotion: 'reduce',
})
const page = await context.newPage()
const pageErrors = []
page.on('pageerror', (error) => pageErrors.push(error.message))

try {
  for (const route of prerenderRoutes) {
    const canonical = routeToCanonical(route)
    await page.goto(routeToLocalUrl(route), { waitUntil: 'networkidle' })
    await page.waitForSelector('main h1', { timeout: 15_000 })
    await page.waitForFunction(
      (href) => document.querySelector('link[rel="canonical"]')?.getAttribute('href') === href,
      canonical,
      { timeout: 10_000 },
    )
    await page.waitForTimeout(120)
    if (pageErrors.length > 0) {
      throw new Error(`预渲染 ${route} 时出现脚本错误：${pageErrors.join('; ')}`)
    }
    const html = await page.content()
    const output = html.startsWith('<!DOCTYPE html>') || html.startsWith('<!doctype html>') ? html : `<!DOCTYPE html>\n${html}`
    const target = route === '/' ? join(dist, 'index.html') : join(dist, route.replace(/^\/+/, ''), 'index.html')
    mkdirSync(dirname(target), { recursive: true })
    writeFileSync(target, output)
    console.log(`prerendered ${route} (${(output.length / 1024).toFixed(1)} KB)`)
  }
} finally {
  await browser.close()
  server.close()
}

/* ---------- 3. sitemap.xml 与 robots.txt ---------- */
const urlEntries = prerenderRoutes
  .map((route) => `  <url>\n    <loc>${escapeXml(routeToCanonical(route))}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </url>`)
  .join('\n')
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlEntries}\n</urlset>\n`
writeFileSync(join(dist, 'sitemap.xml'), sitemap)
console.log(`generated sitemap.xml (${prerenderRoutes.length} urls)`)

const robots = `User-agent: *\nAllow: /\nDisallow: ${base}jwxt/\n\nSitemap: ${siteUrl}sitemap.xml\n`
writeFileSync(join(dist, 'robots.txt'), robots)
console.log('generated robots.txt')

/* ---------- 4. Service Worker：预缓存静态资源 + 页面网络优先 ---------- */
const assetsDir = join(dist, 'assets')
// 只预缓存应用外壳（入口 JS / 主 CSS）与公共静态资源；
// 懒加载路由 chunk 在首次访问时由运行时缓存按需写入，避免首屏提前下载全部页面代码。
const assetFiles = readdirSync(assetsDir)
  .filter((name) => /^index-.*\.(?:js|css)$/.test(name))
  .sort()
if (assetFiles.length === 0) throw new Error('未找到入口 JS/CSS，无法生成 Service Worker 预缓存清单')
const precache = [
  base,
  `${base}app-shell.html`,
  `${base}favicon.svg`,
  `${base}manifest.webmanifest`,
  `${base}og-image.jpg`,
  `${base}icons/icon-192.png`,
  `${base}icons/icon-512.png`,
  `${base}icons/icon-maskable-512.png`,
  `${base}icons/apple-touch-icon.png`,
  ...assetFiles.map((name) => `${base}assets/${name}`),
]
const version = `v1-${createHash('sha256').update(JSON.stringify(precache)).digest('hex').slice(0, 10)}`

const swCode = `/* 由 scripts/postbuild.mjs 在构建时自动生成，请勿手动修改 */
const VERSION = ${JSON.stringify(version)}
const BASE = ${JSON.stringify(base)}
const PRECACHE_URLS = ${JSON.stringify(precache, null, 2)}
const SHELL_URL = BASE + 'app-shell.html'
const PRECACHE_CACHE = 'caohe-precache-' + VERSION
const PAGE_CACHE = 'caohe-pages-' + VERSION
const ASSET_CACHE = 'caohe-assets-' + VERSION
const ASSET_PATTERN = /\\.(?:css|js|svg|png|jpe?g|webp|gif|ico|woff2?)$/i

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(PRECACHE_CACHE)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith('caohe-') && !key.endsWith(VERSION))
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  )
})

async function handleNavigation(request) {
  try {
    const response = await fetch(request)
    if (response && response.ok) {
      const pageCache = await caches.open(PAGE_CACHE)
      await pageCache.put(request, response.clone())
    }
    return response
  } catch (error) {
    const pageCache = await caches.open(PAGE_CACHE)
    const cachedPage = await pageCache.match(request)
    if (cachedPage) return cachedPage
    const cachedShell = await caches.match(SHELL_URL)
    if (cachedShell) return cachedShell
    return new Response('当前处于离线状态，请联网后再访问该页面。', {
      status: 503,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    })
  }
}

async function handleAsset(request, url) {
  const cache = await caches.open(ASSET_CACHE)
  const cached = await cache.match(request)
  if (cached) return cached
  try {
    const response = await fetch(request)
    if (response && response.ok && url.origin === self.location.origin) {
      await cache.put(request, response.clone())
    }
    return response
  } catch (error) {
    const fallback = await cache.match(request)
    if (fallback) return fallback
    throw error
  }
}

self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return

  if (request.mode === 'navigate') {
    event.respondWith(handleNavigation(request))
    return
  }

  if (url.pathname.startsWith(BASE + 'assets/') || ASSET_PATTERN.test(url.pathname)) {
    event.respondWith(handleAsset(request, url))
  }
})
`

writeFileSync(join(dist, 'sw.js'), swCode)
console.log(`generated sw.js (${version}, ${precache.length} precache urls)`)

/* 校验关键构建产物存在 */
const required = ['index.html', '404.html', 'app-shell.html', 'sitemap.xml', 'robots.txt', 'sw.js', 'manifest.webmanifest', 'og-image.jpg']
const missing = required.filter((file) => !existsSync(join(dist, file)))
if (missing.length > 0) throw new Error(`构建产物缺失：${missing.join(', ')}`)
console.log(`postbuild complete: ${prerenderRoutes.length} prerendered pages`)