import { describe, expect, it } from 'vitest'
import {
  DEFAULT_DESCRIPTION,
  DEFAULT_TITLE,
  OG_IMAGE_ALT,
  OG_IMAGE_HEIGHT,
  OG_IMAGE_WIDTH,
  SITE_NAME,
  SITE_ORIGIN,
  absoluteAssetUrl,
  applySeo,
  buildSeo,
  canonicalUrl,
  getRoutePath,
  getSiteUrl,
  normalizeBase,
  normalizeOrigin,
} from './seo'

describe('normalizeBase / getBasePath', () => {
  it('统一处理空值、根路径与仓库子路径前缀', () => {
    expect(normalizeBase(undefined)).toBe('/')
    expect(normalizeBase('')).toBe('/')
    expect(normalizeBase('  ')).toBe('/')
    expect(normalizeBase('/')).toBe('/')
    expect(normalizeBase('caohe-edu')).toBe('/caohe-edu/')
    expect(normalizeBase('/caohe-edu')).toBe('/caohe-edu/')
    expect(normalizeBase('/caohe-edu/')).toBe('/caohe-edu/')
  })
})

describe('normalizeOrigin', () => {
  it('统一小写主机名并去掉末尾斜杠与路径，空值与非法地址有兜底', () => {
    expect(normalizeOrigin()).toBe('https://guyzeus.github.io')
    expect(normalizeOrigin('  ')).toBe('https://guyzeus.github.io')
    expect(normalizeOrigin('https://GuyZeus.github.io/')).toBe('https://guyzeus.github.io')
    expect(normalizeOrigin('https://Example.com/sub/')).toBe('https://example.com')
    expect(normalizeOrigin('not a url/')).toBe('not a url')
  })
})

describe('getSiteUrl / canonicalUrl', () => {
  it('默认根路径与带 base 的站点地址', () => {
    expect(getSiteUrl('/')).toBe(`${SITE_ORIGIN}/`)
    expect(getSiteUrl('/caohe-edu/')).toBe(`${SITE_ORIGIN}/caohe-edu/`)
  })

  it('首页保留站点根路径，其余路由去除首尾斜杠', () => {
    expect(canonicalUrl('/', '/')).toBe(`${SITE_ORIGIN}/`)
    expect(canonicalUrl('', '/caohe-edu/')).toBe(`${SITE_ORIGIN}/caohe-edu/`)
    expect(canonicalUrl('/schools/water/', '/caohe-edu/')).toBe(`${SITE_ORIGIN}/caohe-edu/schools/water`)
    expect(canonicalUrl('news/water-ecology-forum-2026', '/caohe-edu/')).toBe(
      `${SITE_ORIGIN}/caohe-edu/news/water-ecology-forum-2026`,
    )
  })
})

describe('absoluteAssetUrl', () => {
  it('缺省返回默认分享图，绝对地址保持原样', () => {
    expect(absoluteAssetUrl(undefined, '/caohe-edu/')).toBe(`${SITE_ORIGIN}/caohe-edu/og-image.jpg`)
    expect(absoluteAssetUrl('https://example.com/share.png', '/caohe-edu/')).toBe('https://example.com/share.png')
  })

  it('已带部署 base 的构建资源直接拼站点 origin，不重复加 base', () => {
    expect(absoluteAssetUrl('/caohe-edu/assets/hero.jpg', '/caohe-edu/')).toBe(`${SITE_ORIGIN}/caohe-edu/assets/hero.jpg`)
    expect(absoluteAssetUrl('/assets/hero.jpg', '/')).toBe(`${SITE_ORIGIN}/assets/hero.jpg`)
  })

  it('站内相对资源会补全站点 base', () => {
    expect(absoluteAssetUrl('/og-image.jpg', '/caohe-edu/')).toBe(`${SITE_ORIGIN}/caohe-edu/og-image.jpg`)
    expect(absoluteAssetUrl('icons/icon-512.png', '/caohe-edu/')).toBe(`${SITE_ORIGIN}/caohe-edu/icons/icon-512.png`)
    expect(absoluteAssetUrl('./og-image.jpg', '/')).toBe(`${SITE_ORIGIN}/og-image.jpg`)
  })
})

describe('getRoutePath', () => {
  it('根路径与子路径部署下去掉 base', () => {
    expect(getRoutePath('/', '/')).toBe('/')
    expect(getRoutePath('/caohe-edu/', '/caohe-edu/')).toBe('/')
    expect(getRoutePath('/caohe-edu', '/caohe-edu/')).toBe('/')
    expect(getRoutePath('/caohe-edu/schools/water/', '/caohe-edu/')).toBe('/schools/water')
    expect(getRoutePath('/caohe-edu/news', '/caohe-edu/')).toBe('/news')
    expect(getRoutePath('/schools', '/')).toBe('/schools')
    expect(getRoutePath('', '/')).toBe('/')
  })
})

describe('buildSeo', () => {
  it('默认首页 SEO 包含完整 Open Graph / Twitter 标签与 WebPage JSON-LD', () => {
    const doc = buildSeo({}, '/caohe-edu/')
    expect(doc.title).toBe(DEFAULT_TITLE)
    expect(doc.description).toBe(DEFAULT_DESCRIPTION)
    expect(doc.canonical).toBe(`${SITE_ORIGIN}/caohe-edu/`)
    expect(doc.image).toBe(`${SITE_ORIGIN}/caohe-edu/og-image.jpg`)
    expect(doc.imageAlt).toBe(OG_IMAGE_ALT)
    expect(doc.type).toBe('website')

    const map = Object.fromEntries(doc.metas.map((meta) => [meta.key, meta.content]))
    expect(map.description).toBe(DEFAULT_DESCRIPTION)
    expect(map['og:site_name']).toBe(SITE_NAME)
    expect(map['og:locale']).toBe('zh_CN')
    expect(map['og:type']).toBe('website')
    expect(map['og:title']).toBe(DEFAULT_TITLE)
    expect(map['og:url']).toBe(doc.canonical)
    expect(map['og:image']).toBe(doc.image)
    expect(map['og:image:width']).toBe(String(OG_IMAGE_WIDTH))
    expect(map['og:image:height']).toBe(String(OG_IMAGE_HEIGHT))
    expect(map['og:image:alt']).toBe(OG_IMAGE_ALT)
    expect(map['twitter:card']).toBe('summary_large_image')
    expect(map['twitter:title']).toBe(DEFAULT_TITLE)
    expect(map['twitter:image']).toBe(doc.image)
    expect(map['article:published_time']).toBeUndefined()

    expect(doc.jsonLd).toMatchObject({
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: DEFAULT_TITLE,
      description: DEFAULT_DESCRIPTION,
      url: doc.canonical,
      inLanguage: 'zh-CN',
    })
  })

  it('页面标题自动追加校名，空白标题与描述使用默认值', () => {
    const doc = buildSeo({ title: ' 院系设置 ', description: '  ', path: '/schools' }, '/caohe-edu/')
    expect(doc.title).toBe(`院系设置 · ${SITE_NAME}`)
    expect(doc.description).toBe(DEFAULT_DESCRIPTION)
    expect(doc.canonical).toBe(`${SITE_ORIGIN}/caohe-edu/schools`)

    const blank = buildSeo({ title: '   ' }, '/')
    expect(blank.title).toBe(DEFAULT_TITLE)
  })

  it('文章类型输出发布时间与栏目，并保留自定义 JSON-LD', () => {
    const jsonLd = { '@context': 'https://schema.org', '@type': 'NewsArticle', headline: '测试新闻' }
    const doc = buildSeo(
      {
        title: '测试新闻',
        description: '新闻摘要',
        path: '/news/demo',
        type: 'article',
        image: '/caohe-edu/assets/cover.jpg',
        imageAlt: '新闻封面',
        publishedTime: '2026-12-26',
        section: '学校要闻',
        jsonLd,
      },
      '/caohe-edu/',
    )
    const map = Object.fromEntries(doc.metas.map((meta) => [meta.key, meta.content]))
    expect(map['og:type']).toBe('article')
    expect(map['article:published_time']).toBe('2026-12-26')
    expect(map['article:section']).toBe('学校要闻')
    expect(map['og:image']).toBe(`${SITE_ORIGIN}/caohe-edu/assets/cover.jpg`)
    expect(map['og:image:alt']).toBe('新闻封面')
    expect(doc.jsonLd).toBe(jsonLd)
  })

  it('文章类型缺少可选字段时不输出空标签，支持 JSON-LD 数组', () => {
    const list = [{ '@type': 'CollegeOrUniversity' }, { '@type': 'BreadcrumbList' }]
    const doc = buildSeo({ type: 'article', path: '/news/demo', jsonLd: list }, '/')
    const keys = doc.metas.map((meta) => meta.key)
    expect(keys).not.toContain('article:published_time')
    expect(keys).not.toContain('article:section')
    expect(doc.jsonLd).toEqual(list)
  })
})

describe('applySeo', () => {
  it('写入标题、meta、canonical 与 JSON-LD，并在再次调用时更新且不残留旧生成标签', () => {
    const before = document.head.children.length
    const first = applySeo({
      title: '院系设置',
      description: '九个学院与 52 个本科专业',
      path: '/schools',
      image: '/icons/icon-512.png',
    })

    expect(document.title).toBe(`院系设置 · ${SITE_NAME}`)
    expect(document.head.querySelector('meta[name="description"]')?.getAttribute('content')).toBe('九个学院与 52 个本科专业')
    expect(document.head.querySelector('meta[property="og:title"]')?.getAttribute('content')).toBe(first.title)
    expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(`${SITE_ORIGIN}/schools`)
    expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(first.canonical)
    const script = document.head.querySelector('script[data-seo-jsonld]')
    expect(script?.getAttribute('type')).toBe('application/ld+json')
    expect(JSON.parse(script?.textContent ?? '{}')).toMatchObject({ '@type': 'WebPage', url: first.canonical })

    applySeo({
      title: '测试新闻',
      description: '摘要',
      path: '/news/demo',
      type: 'article',
      publishedTime: '2026-12-26',
      section: '学校要闻',
      jsonLd: { '@type': 'NewsArticle', headline: '</script><script>alert(1)</script>' },
    })

    expect(document.title).toBe(`测试新闻 · ${SITE_NAME}`)
    expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(`${SITE_ORIGIN}/news/demo`)
    expect(document.head.querySelector('meta[property="og:type"]')?.getAttribute('content')).toBe('article')
    expect(document.head.querySelector('meta[property="article:published_time"]')?.getAttribute('content')).toBe('2026-12-26')
    expect(document.head.querySelector('meta[property="article:section"]')?.getAttribute('content')).toBe('学校要闻')
    expect(document.head.querySelectorAll('script[data-seo-jsonld]')).toHaveLength(1)
    const nextScript = document.head.querySelector('script[data-seo-jsonld]')
    expect(nextScript?.textContent).toContain('\\u003c/script>')
    expect(nextScript?.textContent).not.toContain('</script>')

    // 切回普通页面后，上一页面的文章 meta 标签应被清理
    applySeo({ title: '关于我们', path: '/about' })
    expect(document.head.querySelector('meta[property="article:published_time"]')).toBeNull()
    expect(document.head.querySelector('meta[property="article:section"]')).toBeNull()
    expect(document.head.querySelector('meta[property="og:type"]')?.getAttribute('content')).toBe('website')
    expect(document.head.children.length).toBeGreaterThanOrEqual(before)
  })
})
