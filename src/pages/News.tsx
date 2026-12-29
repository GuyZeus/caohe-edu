import { useMemo, useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Icon } from '@/components/ui/Icon'
import { NewsCard } from '@/components/ui/NewsCard'
import { PageHero } from '@/components/ui/PageHero'
import { img } from '@/data/images'
import { newsCategories, newsSorted, type NewsCategory } from '@/data/news'
import { usePageTitle } from '@/hooks/usePageTitle'

const PAGE_SIZE = 6
type CategoryFilter = '全部' | NewsCategory

export default function News() {
  usePageTitle('新闻中心')

  const [searchParams, setSearchParams] = useSearchParams()
  const catParam = searchParams.get('cat')
  const activeCategory: CategoryFilter = newsCategories.includes(catParam as CategoryFilter)
    ? (catParam as CategoryFilter)
    : '全部'
  const query = searchParams.get('q') ?? ''

  /* URL 中的 q 变化时输入框草稿自动跟随（渲染期派生，无需 effect 重置） */
  const [draftState, setDraftState] = useState({ source: query, value: query })
  const draft = draftState.source === query ? draftState.value : query
  const setDraft = (value: string) => setDraftState({ source: query, value })

  /* 筛选条件变化时「加载更多」的条数自动回到首页条数 */
  const filterKey = `${activeCategory}\u0000${query}`
  const [moreState, setMoreState] = useState({ key: filterKey, count: PAGE_SIZE })
  const visibleCount = moreState.key === filterKey ? moreState.count : PAGE_SIZE

  const updateParams = (mutate: (next: URLSearchParams) => void) => {
    const next = new URLSearchParams(searchParams)
    mutate(next)
    setSearchParams(next, { replace: true, preventScrollReset: true })
  }

  const setCategory = (cat: CategoryFilter) => {
    updateParams((next) => {
      if (cat === '全部') next.delete('cat')
      else next.set('cat', cat)
    })
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const q = draft.trim()
    updateParams((next) => {
      if (q) next.set('q', q)
      else next.delete('q')
    })
  }

  const clearSearch = () => {
    setDraft('')
    updateParams((next) => next.delete('q'))
  }

  const resetAll = () => {
    setDraft('')
    setSearchParams(new URLSearchParams(), { replace: true, preventScrollReset: true })
  }

  const filtered = useMemo(() => {
    const keyword = query.trim().toLowerCase()
    return newsSorted.filter((item) => {
      if (activeCategory !== '全部' && item.category !== activeCategory) return false
      if (!keyword) return true
      return [item.title, item.summary, item.source, item.category, ...item.body].some((text) =>
        text.toLowerCase().includes(keyword),
      )
    })
  }, [activeCategory, query])

  const visibleItems = filtered.slice(0, visibleCount)
  const remaining = filtered.length - visibleItems.length

  return (
    <>
      <PageHero
        eyebrow="News Center"
        title="新闻中心"
        desc="学校要闻、学术科研、校园文化、通知公告与媒体聚焦，记录漕河人前行的每一天。"
        image={img.newsForum}
        crumbs={[{ label: '首页', to: '/' }, { label: '新闻中心' }]}
      />

      <section className="section news-page" aria-label="新闻列表">
        <div className="container">
          <div className="news-toolbar">
            <div className="chip-row" role="group" aria-label="按栏目筛选">
              {newsCategories.map((cat) => {
                const count = cat === '全部' ? newsSorted.length : newsSorted.filter((n) => n.category === cat).length
                return (
                  <button
                    key={cat}
                    type="button"
                    className="chip"
                    aria-pressed={activeCategory === cat}
                    onClick={() => setCategory(cat)}
                  >
                    {cat}
                    <span className="chip__count tnum">{count}</span>
                  </button>
                )
              })}
            </div>

            <search className="news-search">
              <form className="news-search__form" role="search" onSubmit={handleSubmit}>
                <label htmlFor="news-search-input" className="visually-hidden">
                  搜索新闻
                </label>
                <input
                  id="news-search-input"
                  type="search"
                  name="q"
                  className="input"
                  placeholder="搜索标题、正文或来源…"
                  autoComplete="off"
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                />
                <button type="submit" className="btn btn--primary">
                  <Icon name="search" size={16} />
                  搜索
                </button>
              </form>
            </search>
          </div>

          <div className="news-result" role="status" aria-live="polite">
            <p>
              共找到 <strong className="tnum">{filtered.length}</strong> 条
              {activeCategory !== '全部' ? `「${activeCategory}」` : ''}
              {query.trim() ? `包含「${query.trim()}」的` : ''}内容
            </p>
            {query.trim() ? (
              <button type="button" className="news-result__clear" onClick={clearSearch}>
                清除搜索「{query.trim()}」
                <Icon name="close" size={14} />
              </button>
            ) : null}
          </div>

          {filtered.length > 0 ? (
            <>
              <div className="news-grid news-grid--3">
                {visibleItems.map((item) => (
                  <NewsCard key={item.id} item={item} showSummary headingLevel="h2" className="reveal" />
                ))}
              </div>
              {remaining > 0 ? (
                <div className="news-more">
                  <button
                    type="button"
                    className="btn btn--outline"
                    onClick={() => setMoreState({ key: filterKey, count: visibleCount + PAGE_SIZE })}
                  >
                    加载更多（剩余 {remaining} 条）
                    <Icon name="chevronDown" size={16} />
                  </button>
                </div>
              ) : null}
            </>
          ) : (
            <div className="empty-state">
              <Icon name="search" size={36} />
              <strong>没有找到相关内容</strong>
              <p>换一个关键词，或清除筛选条件后再试试。</p>
              <button type="button" className="btn btn--primary btn--sm" onClick={resetAll}>
                查看全部新闻
              </button>
            </div>
          )}
        </div>
      </section>
    </>
  )
}
