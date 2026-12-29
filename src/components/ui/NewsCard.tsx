import type { NewsItem } from '@/data/news'
import { formatDateDot } from '@/lib/format'
import { cn } from '@/lib/format'
import { AppLink } from './AppLink'
import { Icon } from './Icon'

interface NewsCardProps {
  item: NewsItem
  /** grid：上图下文；row：左图右文（容器宽度 ≥ 33rem 时生效） */
  variant?: 'grid' | 'row'
  showSummary?: boolean
  headingLevel?: 'h2' | 'h3' | 'h4'
  className?: string
}

export function NewsCard({
  item,
  variant = 'grid',
  showSummary = true,
  headingLevel = 'h3',
  className,
}: NewsCardProps) {
  const Heading = headingLevel
  return (
    <article className={cn('news-card-wrap', className)}>
      <div className={cn('news-card', variant === 'row' && 'news-card--row')}>
        <div className="news-card__media">
          <img src={item.cover} alt="" loading="lazy" decoding="async" width={1280} height={800} />
        </div>
        <div className="news-card__body">
          <div className="news-card__meta">
            <span className="tag">{item.category}</span>
            <time dateTime={item.date}>{formatDateDot(item.date)}</time>
          </div>
          <Heading className="news-card__title">
            <AppLink to={`/news/${item.id}`}>{item.title}</AppLink>
          </Heading>
          {showSummary ? <p className="news-card__summary">{item.summary}</p> : null}
          <span className="news-card__more" aria-hidden="true">
            阅读全文
            <Icon name="arrowRight" size={14} />
          </span>
        </div>
      </div>
    </article>
  )
}