export const SITE_NAME = '漕河大学'
const DEFAULT_SITE_ORIGIN = 'https://guyzeus.github.io'

/** 归一化站点源（协议 + 小写主机名），忽略末尾斜杠与路径；未配置时回退到默认 Pages 域名 */
export function normalizeOrigin(raw?: string): string {
  const value = (raw ?? '').trim()
  if (!value) return DEFAULT_SITE_ORIGIN
  try {
    return new URL(value).origin
  } catch {
    return value.replace(/\/+$/, '')
  }
}

const envSiteOrigin = typeof import.meta.env === 'undefined' ? undefined : import.meta.env.VITE_SITE_URL
export const SITE_ORIGIN = normalizeOrigin(envSiteOrigin)
export const DEFAULT_TITLE = '漕河大学 · 上善若水 厚德致远'
export const DEFAULT_DESCRIPTION =
  '漕河大学官方网站（前端演示项目）：坐落于漕河之滨，以工学为主、多学科协调发展，设有 9 个学院、52 个本科专业。含学校概况、院系设置、招生就业、新闻中心、校园生活与演示版教务系统。'
export const OG_IMAGE_PATH = 'og-image.jpg'
export const OG_IMAGE_WIDTH = 1200
export const OG_IMAGE_HEIGHT = 630
export const OG_IMAGE_ALT = '漕河大学校园航拍与校名、校训'

export type SeoType = 'website' | 'article'

export interface SeoOptions {
  /** 页面标题（不含“· 漕河大学”；首页留空使用默认标题） */
  title?: string
  description?: string
  /** 路由 path，默认由当前 location 推导 */
  path?: string
  type?: SeoType
  /** 分享图地址；默认使用 public/og-image.jpg */
  image?: string
  imageAlt?: string
  publishedTime?: string
  section?: string
  jsonLd?: Record<string, unknown> | Array<Record<string, unknown>>
}

export interface SeoMeta {
  attr: 'name' | 'property'
  key: string
  content: string
}

export interface SeoDocument {
  title: string
  description: string
  canonical: string
  image: string
  imageAlt: string
  type: SeoType
  metas: SeoMeta[]
  jsonLd: Record<string, unknown> | Array<Record<string, unknown>>
}

export function normalizeBase(raw: string | undefined): string {
  const value = (raw ?? '').trim()
  if (!value || value === '/') return '/'
  const withLeading = value.startsWith('/') ? value : `/${value}`
  return withLeading.endsWith('/') ? withLeading : `${withLeading}/`
}

export function getBasePath(raw: string | undefined = import.meta.env.BASE_URL): string {
  return normalizeBase(raw)
}

/** 站点根地址（含部署 base，例如 https://guyzeus.github.io/caohe-edu/） */
export function getSiteUrl(rawBase: string | undefined = import.meta.env.BASE_URL): string {
  return `${SITE_ORIGIN}${getBasePath(rawBase)}`
}

/** 把路由 path 转成规范链接；首页就是站点根地址 */
export function canonicalUrl(path: string, rawBase: string | undefined = import.meta.env.BASE_URL): string {
  const site = getSiteUrl(rawBase)
  const clean = (path || '/').replace(/^\/+/, '').replace(/\/+$/, '')
  return clean ? `${site}${clean}` : site
}

/** 把站内资源路径转成可被社交平台抓取的绝对地址 */
export function absoluteAssetUrl(url?: string, rawBase: string | undefined = import.meta.env.BASE_URL): string {
  const base = getBasePath(rawBase)
  const site = getSiteUrl(rawBase)
  if (!url) return `${site}${OG_IMAGE_PATH}`
  if (/^https?:\/\//i.test(url)) return url
  if (base !== '/' && url.startsWith(base)) return `${SITE_ORIGIN}${url}`
  return `${site}${url.replace(/^\.?\//, '')}`
}

/** 从浏览器 pathname 中去掉部署 base，得到路由内部 path */
export function getRoutePath(pathname: string, rawBase: string | undefined = import.meta.env.BASE_URL): string {
  const base = getBasePath(rawBase)
  let path = pathname || '/'
  if (base !== '/' && (path === base.slice(0, -1) || path.startsWith(base))) {
    path = path.slice(base.length - 1)
  }
  if (!path.startsWith('/')) path = `/${path}`
  if (path.length > 1) path = path.replace(/\/+$/, '')
  return path || '/'
}

function resolveTitle(title: string | undefined): string {
  const trimmed = title?.trim()
  return trimmed ? `${trimmed} · ${SITE_NAME}` : DEFAULT_TITLE
}

/** 根据页面信息构建完整的 SEO 文档描述（纯函数，便于测试与预渲染） */
export function buildSeo(input: SeoOptions = {}, rawBase?: string): SeoDocument {
  const base = rawBase
  const title = resolveTitle(input.title)
  const description = input.description?.trim() || DEFAULT_DESCRIPTION
  const canonical = canonicalUrl(input.path ?? '/', base)
  const image = absoluteAssetUrl(input.image, base)
  const imageAlt = input.imageAlt?.trim() || OG_IMAGE_ALT
  const type: SeoType = input.type ?? 'website'

  const metas: SeoMeta[] = [
    { attr: 'name', key: 'description', content: description },
    { attr: 'property', key: 'og:site_name', content: SITE_NAME },
    { attr: 'property', key: 'og:locale', content: 'zh_CN' },
    { attr: 'property', key: 'og:type', content: type },
    { attr: 'property', key: 'og:title', content: title },
    { attr: 'property', key: 'og:description', content: description },
    { attr: 'property', key: 'og:url', content: canonical },
    { attr: 'property', key: 'og:image', content: image },
    { attr: 'property', key: 'og:image:width', content: String(OG_IMAGE_WIDTH) },
    { attr: 'property', key: 'og:image:height', content: String(OG_IMAGE_HEIGHT) },
    { attr: 'property', key: 'og:image:alt', content: imageAlt },
    { attr: 'name', key: 'twitter:card', content: 'summary_large_image' },
    { attr: 'name', key: 'twitter:title', content: title },
    { attr: 'name', key: 'twitter:description', content: description },
    { attr: 'name', key: 'twitter:image', content: image },
    { attr: 'name', key: 'twitter:image:alt', content: imageAlt },
  ]

  if (type === 'article') {
    if (input.publishedTime) {
      metas.push({ attr: 'property', key: 'article:published_time', content: input.publishedTime })
    }
    if (input.section) {
      metas.push({ attr: 'property', key: 'article:section', content: input.section })
    }
  }

  const jsonLd =
    input.jsonLd ??
    ({
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: title,
      description,
      url: canonical,
      inLanguage: 'zh-CN',
    } satisfies Record<string, unknown>)

  return { title, description, canonical, image, imageAlt, type, metas, jsonLd }
}

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attr, key)
    element.dataset.seoGenerated = 'true'
    document.head.appendChild(element)
  }
  element.setAttribute('content', content)
}

/** 将 SEO 信息写入 document.head，供 SPA 路由切换时保持分享卡片与结构化数据同步 */
export function applySeo(input: SeoOptions): SeoDocument {
  const doc = buildSeo(input)
  document.title = doc.title

  document.head.querySelectorAll('meta[data-seo-generated="true"]').forEach((element) => element.remove())
  for (const meta of doc.metas) setMeta(meta.attr, meta.key, meta.content)

  let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  if (!canonical) {
    canonical = document.createElement('link')
    canonical.rel = 'canonical'
    document.head.appendChild(canonical)
  }
  canonical.href = doc.canonical

  let script = document.head.querySelector<HTMLScriptElement>('script[data-seo-jsonld]')
  if (!script) {
    script = document.createElement('script')
    script.type = 'application/ld+json'
    script.dataset.seoJsonld = 'true'
    document.head.appendChild(script)
  }
  script.textContent = JSON.stringify(doc.jsonLd).replace(/</g, '\\u003c')

  return doc
}