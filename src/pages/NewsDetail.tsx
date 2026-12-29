import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { AppLink } from '@/components/ui/AppLink'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { Icon } from '@/components/ui/Icon'
import { ResponsiveImage } from '@/components/ui/ResponsiveImage'
import { ScrollProgress } from '@/components/ui/ScrollProgress'
import { getCollege } from '@/data/colleges'
import { formatNewsDate, getNews, newsSorted } from '@/data/news'
import { usePageTitle } from '@/hooks/usePageTitle'
import { formatDateDot } from '@/lib/format'
import { buildArticleOutline } from '@/lib/newsReading'
import { absoluteAssetUrl, canonicalUrl, getSiteUrl, type SeoOptions } from '@/lib/seo'

const FONT_SIZES = [
  { value: 'sm', label: '小' },
  { value: 'md', label: '标准' },
  { value: 'lg', label: '大' },
] as const

type FontSize = (typeof FONT_SIZES)[number]['value']

async function copyLinkToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    /* 继续尝试降级复制 */
  }
  try {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.setAttribute('readonly', '')
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    const ok = document.execCommand('copy')
    textarea.remove()
    return ok
  } catch {
    return false
  }
}

export default function NewsDetail() {
  const { id } = useParams()
  const item = getNews(id)
  const seo: SeoOptions | undefined = item
    ? {
        description: item.summary,
        image: item.cover,
        imageAlt: item.title,
        type: 'article',
        publishedTime: item.date,
        section: item.category,
        jsonLd: [
          {
            '@context': 'https://schema.org',
            '@type': 'NewsArticle',
            headline: item.title,
            description: item.summary,
            datePublished: item.date,
            dateModified: item.date,
            articleSection: item.category,
            inLanguage: 'zh-CN',
            mainEntityOfPage: { '@type': 'WebPage', '@id': canonicalUrl(`/news/${item.id}`) },
            image: [absoluteAssetUrl(item.cover)],
            author: { '@type': 'Organization', name: item.source },
            publisher: {
              '@type': 'Organization',
              name: '漕河大学',
              logo: { '@type': 'ImageObject', url: absoluteAssetUrl('icons/icon-512.png') },
            },
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: '首页', item: getSiteUrl() },
              { '@type': 'ListItem', position: 2, name: '新闻中心', item: canonicalUrl('/news') },
              { '@type': 'ListItem', position: 3, name: item.title, item: canonicalUrl(`/news/${item.id}`) },
            ],
          },
        ],
      }
    : undefined
  usePageTitle(item ? item.title : '新闻未找到', seo)

  const body = item?.body ?? []
  const outline = buildArticleOutline(body)
  const [fontSize, setFontSize] = useState<FontSize>('md')
  const [shareState, setShareState] = useState<{ id: string; text: string } | null>(null)

  if (!item) {
    return (
      <section className="section">
        <div className="container">
          <div className="empty-state">
            <Icon name="fileText" size={36} />
            <strong>未找到这篇新闻</strong>
            <p>它可能已被撤下，或链接地址有误。</p>
            <AppLink to="/news" className="btn btn--primary">
              返回新闻中心
            </AppLink>
          </div>
        </div>
      </section>
    )
  }

  const index = newsSorted.findIndex((n) => n.id === item.id)
  const newer = index > 0 ? newsSorted[index - 1] : null
  const older = index < newsSorted.length - 1 ? newsSorted[index + 1] : null
  const college = item.college ? getCollege(item.college) : undefined
  const related = newsSorted
    .filter(
      (n) =>
        n.id !== item.id &&
        (n.category === item.category || (item.college && n.college === item.college)),
    )
    .slice(0, 4)

  const handleCopyLink = async () => {
    const ok = await copyLinkToClipboard(window.location.href)
    setShareState({
      id: item.id,
      text: ok ? '链接已复制（演示内容，仅用于功能演示）' : '复制失败，请手动复制浏览器地址栏链接（演示内容）',
    })
  }

  return (
    <>
      <ScrollProgress />
      <article className="news-article">
        <header className="news-article__header on-dark">
          <ResponsiveImage className="news-article__bg" src={item.cover} alt="" sizes="100vw" fetchPriority="high" />
          <div className="container news-article__header-inner">
            <Breadcrumb
              items={[
                { label: '首页', to: '/' },
                { label: '新闻中心', to: '/news' },
                { label: item.category, to: `/news?cat=${encodeURIComponent(item.category)}` },
                { label: item.title },
              ]}
            />
            <p className="news-article__meta">
              <span className="tag tag--gold">{item.category}</span>
              <time dateTime={item.date}>{formatNewsDate(item.date)}</time>
              <span>来源：{item.source}</span>
            </p>
            <h1 className="news-article__title">{item.title}</h1>
            <p className="news-article__summary">{item.summary}</p>
          </div>
        </header>

        <div className="container news-article__layout">
          <div className="news-article__main">
            <figure className="news-article__cover">
              <ResponsiveImage src={item.cover} alt={`${item.title} 配图`} sizes="(max-width: 1024px) 100vw, 760px" />
              <figcaption>配图为 AI 生成的演示图片</figcaption>
            </figure>

            <div className="article-toolbar">
              <div className="article-toolbar__group" role="group" aria-label="正文字号">
                <span className="article-toolbar__label">字号</span>
                {FONT_SIZES.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    className="article-toolbar__btn"
                    aria-pressed={fontSize === option.value}
                    onClick={() => setFontSize(option.value)}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
              <button type="button" className="btn btn--outline btn--sm" onClick={handleCopyLink}>
                <Icon name="link" size={15} />
                复制链接
              </button>
              <span className="article-toolbar__note">演示内容 · 分享功能仅作展示</span>
            </div>
            {shareState?.id === item.id ? (
              <p className="article-toolbar__status" role="status">
                <Icon name="info" size={14} />
                {shareState.text}
              </p>
            ) : null}

            <div className={`prose news-article__prose news-article__prose--${fontSize}`}>
              {item.body.map((paragraph, paragraphIndex) => (
                <p key={paragraph.slice(0, 16)} id={`article-section-${paragraphIndex + 1}`}>
                  {paragraph}
                </p>
              ))}
            </div>

            <div className="news-article__foot">
              {college ? (
                <AppLink to={`/schools/${college.slug}`} className="news-article__college">
                  <span className="tag">相关学院</span>
                  {college.name}
                  <Icon name="chevronRight" size={16} />
                </AppLink>
              ) : (
                <span />
              )}
              <AppLink to="/news" className="text-link">
                <Icon name="chevronLeft" size={16} />
                返回新闻中心
              </AppLink>
            </div>

            <nav className="article-pager" aria-label="上一篇与下一篇">
              {newer ? (
                <AppLink to={`/news/${newer.id}`} className="article-pager__item">
                  <span>上一篇</span>
                  <strong>{newer.title}</strong>
                </AppLink>
              ) : (
                <span className="article-pager__item article-pager__item--empty">
                  <span>上一篇</span>
                  <strong>已是最新一篇</strong>
                </span>
              )}
              {older ? (
                <AppLink to={`/news/${older.id}`} className="article-pager__item article-pager__item--next">
                  <span>下一篇</span>
                  <strong>{older.title}</strong>
                </AppLink>
              ) : (
                <span className="article-pager__item article-pager__item--next article-pager__item--empty">
                  <span>下一篇</span>
                  <strong>已是最后一篇</strong>
                </span>
              )}
            </nav>
          </div>

          <aside className="news-aside">
            {outline.length > 0 ? (
              <nav className="article-toc" aria-labelledby="article-toc-title">
                <h2 id="article-toc-title" className="news-aside__title">
                  本文目录
                </h2>
                <ol className="article-toc__list">
                  {outline.map((section) => (
                    <li key={section.id}>
                      <a href={`#${section.id}`}>{section.label}</a>
                    </li>
                  ))}
                </ol>
              </nav>
            ) : null}
            <h2 id="news-aside-title" className="news-aside__title">
              相关阅读
            </h2>
            <ul className="news-aside__list">
              {related.map((n) => (
                <li key={n.id}>
                  <AppLink to={`/news/${n.id}`} className="news-aside__item">
                    <ResponsiveImage src={n.cover} alt="" loading="lazy" sizes="96px" />
                    <span className="news-aside__text">
                      <span className="tag">{n.category}</span>
                      <strong>{n.title}</strong>
                      <time dateTime={n.date}>{formatDateDot(n.date)}</time>
                    </span>
                  </AppLink>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </article>
    </>
  )
}