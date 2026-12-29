import { useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { AppLink } from '@/components/ui/AppLink'
import { Icon } from '@/components/ui/Icon'
import { Logo } from '@/components/ui/Logo'
import { university } from '@/data/school'
import { useFocusTrap } from '@/hooks/useFocusTrap'
import { useLightDismiss } from '@/hooks/useLightDismiss'
import { prefetchRoute } from '@/lib/routePrefetch'
import type { SearchResult } from '@/lib/search'

const NAV_ITEMS = [
  { label: '首页', to: '/' },
  { label: '学校概况', to: '/about' },
  { label: '院系设置', to: '/schools' },
  { label: '招生就业', to: '/admissions' },
  { label: '新闻中心', to: '/news' },
  { label: '校园生活', to: '/campus' },
]

const TOP_LINKS = [
  { label: '教务系统', to: '/jwxt' },
  { label: '招生就业', to: '/admissions' },
  { label: '新闻中心', to: '/news' },
  { label: '校园生活', to: '/campus' },
]

function isActive(pathname: string, to: string): boolean {
  if (to === '/') return pathname === '/'
  return pathname === to || pathname.startsWith(`${to}/`)
}

export function Header() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  /* 弹层开关与当前路径绑定：路由变化后自动视为关闭，无需 effect 重置 */
  const [drawer, setDrawer] = useState({ path: pathname, open: false })
  const [search, setSearch] = useState({ path: pathname, open: false })
  const drawerOpen = drawer.path === pathname && drawer.open
  const searchOpen = search.path === pathname && search.open
  const setDrawerOpen = (open: boolean) => setDrawer({ path: pathname, open })
  const setSearchOpen = (open: boolean) => setSearch({ path: pathname, open })
  const [query, setQuery] = useState('')
  const [activeState, setActiveState] = useState({ query: '', index: 0 })
  const [searchApi, setSearchApi] = useState<typeof import('@/lib/search') | null>(null)
  const [searchFailed, setSearchFailed] = useState(false)
  const drawerRef = useRef<HTMLDialogElement>(null)
  const searchRef = useRef<HTMLDialogElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)
  useLightDismiss(drawerRef)
  useLightDismiss(searchRef)
  useFocusTrap(drawerRef, drawerOpen)
  useFocusTrap(searchRef, searchOpen)

  /* 打开 / 关闭移动端抽屉（原生 dialog） */
  useEffect(() => {
    const dialog = drawerRef.current
    if (!dialog) return
    dialog.setAttribute('closedby', 'any')
    if (drawerOpen && !dialog.open) dialog.showModal()
    if (!drawerOpen && dialog.open) dialog.close()
  }, [drawerOpen])

  /* 打开 / 关闭搜索框（原生 dialog），打开后聚焦输入框 */
  useEffect(() => {
    const dialog = searchRef.current
    if (!dialog) return
    dialog.setAttribute('closedby', 'any')
    if (searchOpen && !dialog.open) {
      dialog.showModal()
      requestAnimationFrame(() => {
        searchInputRef.current?.focus()
        searchInputRef.current?.select()
      })
    }
    if (!searchOpen && dialog.open) dialog.close()
  }, [searchOpen])

  /* 全局快捷键 Ctrl / ⌘ + K 打开搜索 */
  useEffect(() => {
    function handleGlobalKeyDown(event: globalThis.KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && !event.altKey && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setSearch({ path: pathname, open: true })
      }
    }
    window.addEventListener('keydown', handleGlobalKeyDown)
    return () => window.removeEventListener('keydown', handleGlobalKeyDown)
  }, [pathname])

  /* 搜索索引按需加载，避免把课程等数据打进首屏主包 */
  useEffect(() => {
    if (!searchOpen || searchApi || searchFailed) return
    let cancelled = false
    void import('@/lib/search')
      .then((module) => {
        if (!cancelled) setSearchApi(module)
      })
      .catch(() => {
        if (!cancelled) setSearchFailed(true)
      })
    return () => {
      cancelled = true
    }
  }, [searchOpen, searchApi, searchFailed])

  const results = useMemo(() => (searchApi ? searchApi.searchSite(query) : []), [searchApi, query])
  const activeIndex = results.length
    ? Math.min(activeState.query === query ? activeState.index : 0, results.length - 1)
    : -1
  const activeResult = activeIndex >= 0 ? results[activeIndex] : null

  const closeDrawer = () => setDrawerOpen(false)
  const closeSearch = () => {
    setSearchOpen(false)
    setQuery('')
    setActiveState({ query: '', index: 0 })
  }

  const selectResult = (result: SearchResult) => {
    closeSearch()
    /* 模态弹窗内不使用视图过渡：弹层关闭与视图过渡叠加时浏览器会跳过过渡并中断导航 */
    navigate(result.to)
  }

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (activeResult) {
      selectResult(activeResult)
      return
    }
    const q = query.trim()
    closeSearch()
    navigate(q ? `/news?q=${encodeURIComponent(q)}` : '/news')
  }

  const handleSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      if (results.length === 0) return
      event.preventDefault()
      const next =
        event.key === 'ArrowDown'
          ? activeIndex < 0
            ? 0
            : (activeIndex + 1) % results.length
          : activeIndex <= 0
            ? results.length - 1
            : activeIndex - 1
      setActiveState({ query, index: next })
      void prefetchRoute(results[next].to)
    } else if (event.key === 'Escape') {
      event.preventDefault()
      closeSearch()
    }
  }

  return (
    <header className="site-header">
      <div className="topbar on-dark">
        <div className="container topbar__inner">
          <p className="topbar__brand">
            <span>漕河大学 · 官方网站</span>
            <span className="topbar__en" lang="en">
              Caohe University
            </span>
          </p>
          <ul className="topbar__links">
            {TOP_LINKS.map((link) => (
              <li key={link.to}>
                <AppLink to={link.to}>{link.label}</AppLink>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mainbar">
        <div className="container mainbar__inner">
          <AppLink to="/" className="brand">
            <Logo size={46} title="" />
            <span className="brand__text">
              <span className="brand__name">{university.name}</span>
              <span className="brand__en" lang="en">
                {university.nameEn}
              </span>
            </span>
            <span className="visually-hidden">首页</span>
          </AppLink>

          <nav className="mainnav" aria-label="主导航">
            <ul className="mainnav__list">
              {NAV_ITEMS.map((item) => (
                <li key={item.to}>
                  <AppLink
                    to={item.to}
                    className="mainnav__link"
                    aria-current={isActive(pathname, item.to) ? 'page' : undefined}
                  >
                    {item.label}
                  </AppLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="header-actions">
            <button
              type="button"
              className="icon-btn"
              aria-label="搜索网站内容"
              aria-haspopup="dialog"
              title="搜索（Ctrl / ⌘ + K）"
              onClick={() => setSearchOpen(true)}
            >
              <Icon name="search" size={20} />
            </button>
            <AppLink to="/jwxt" className="btn btn--primary btn--sm header-cta">
              教务系统
            </AppLink>
            <button
              type="button"
              className="icon-btn menu-btn"
              aria-label="打开导航菜单"
              aria-haspopup="dialog"
              aria-expanded={drawerOpen}
              aria-controls="mobile-drawer"
              onClick={() => setDrawerOpen(true)}
            >
              <Icon name="menu" size={22} />
            </button>
          </div>
        </div>
      </div>

      {/* 移动端导航抽屉 */}
      <dialog
        ref={drawerRef}
        id="mobile-drawer"
        className="mobile-drawer"
        aria-label="站点导航"
        onClose={() => setDrawerOpen(false)}
      >
        <div className="drawer-head">
          <AppLink to="/" className="brand" onClick={closeDrawer} viewTransition={false}>
            <Logo size={40} title="" />
            <span className="brand__text">
              <span className="brand__name">{university.name}</span>
              <span className="brand__en" lang="en">
                {university.nameEn}
              </span>
            </span>
          </AppLink>
          <button type="button" className="icon-btn" aria-label="关闭导航菜单" autoFocus onClick={closeDrawer}>
            <Icon name="close" size={22} />
          </button>
        </div>

        <nav className="drawer-nav" aria-label="移动端主导航">
          <ul>
            {NAV_ITEMS.map((item) => (
              <li key={item.to}>
                <AppLink
                  to={item.to}
                  className="drawer-link"
                  aria-current={isActive(pathname, item.to) ? 'page' : undefined}
                  onClick={closeDrawer}
                  viewTransition={false}
                >
                  {item.label}
                  <Icon name="chevronRight" size={18} />
                </AppLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="drawer-foot">
          <AppLink to="/jwxt" className="btn btn--primary btn--block" onClick={closeDrawer} viewTransition={false}>
            进入教务系统
          </AppLink>
          <p>
            招生咨询热线
            <br />
            <a href="tel:03125551952">{university.admissionPhone}</a>
          </p>
        </div>
      </dialog>

      {/* 站内搜索：全局命令面板（新闻 / 学院 / 专业 / 课程） */}
      <dialog
        ref={searchRef}
        className="search-dialog"
        aria-labelledby="site-search-title"
        onClose={closeSearch}
      >
        <search>
          <form className="search-dialog__form" onSubmit={handleSearchSubmit}>
            <div className="search-dialog__head">
              <h2 id="site-search-title" className="search-dialog__title">
                搜索漕河大学
              </h2>
              <button type="button" className="icon-btn" aria-label="关闭搜索" onClick={closeSearch}>
                <Icon name="close" size={20} />
              </button>
            </div>
            <div className="search-dialog__row">
              <label htmlFor="site-search-input" className="visually-hidden">
                搜索关键词
              </label>
              <input
                ref={searchInputRef}
                id="site-search-input"
                type="search"
                name="q"
                className="input"
                placeholder="搜索新闻、学院、专业或课程…"
                autoComplete="off"
                role="combobox"
                aria-expanded={searchOpen && results.length > 0}
                aria-controls="site-search-results"
                aria-activedescendant={activeResult ? `site-search-option-${activeIndex}` : undefined}
                aria-autocomplete="list"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={handleSearchKeyDown}
              />
              <button type="submit" className="btn btn--primary">
                <Icon name="search" size={18} />
                搜索
              </button>
            </div>

            {query.trim() ? (
              <div className="search-dialog__results-wrap">
                {!searchApi && !searchFailed ? (
                  <p className="search-dialog__status">正在准备搜索索引…</p>
                ) : searchFailed ? (
                  <p className="search-dialog__status">搜索索引加载失败，按 Enter 可在新闻中心检索。</p>
                ) : results.length > 0 ? (
                  <ul id="site-search-results" className="search-results" role="listbox" aria-label="搜索结果">
                    {results.map((result, index) => (
                      <li key={result.id} role="presentation">
                        <button
                          type="button"
                          id={`site-search-option-${index}`}
                          role="option"
                          aria-selected={index === activeIndex}
                          tabIndex={-1}
                          className="search-result"
                          onMouseEnter={() => {
                            setActiveState({ query, index })
                            void prefetchRoute(result.to)
                          }}
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() => selectResult(result)}
                        >
                          <span className="search-result__kind">{result.kindLabel}</span>
                          <span className="search-result__body">
                            <span className="search-result__title">{result.title}</span>
                            <span className="search-result__subtitle">{result.subtitle}</span>
                            <span className="search-result__meta">{result.meta}</span>
                          </span>
                          <Icon name="chevronRight" size={16} />
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="search-dialog__empty">
                    <p>没有找到与「{query.trim()}」相关的内容。</p>
                    <button
                      type="button"
                      className="btn btn--outline btn--sm"
                      onClick={() => {
                        const q = query.trim()
                        closeSearch()
                        navigate(`/news?q=${encodeURIComponent(q)}`)
                      }}
                    >
                      在新闻中心搜索
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <p className="search-dialog__hint">统一检索新闻、学院、专业与课程，输入关键词后可用方向键选择结果。</p>
            )}

            <div className="search-dialog__foot" role="note" aria-label="键盘操作提示">
              <span>
                <kbd>↑</kbd>
                <kbd>↓</kbd> 选择
              </span>
              <span>
                <kbd>Enter</kbd> 打开
              </span>
              <span>
                <kbd>Esc</kbd> 关闭
              </span>
              {query.trim() && results.length > 0 ? (
                <span className="search-dialog__count">共 {results.length} 条结果</span>
              ) : null}
            </div>
          </form>
        </search>
      </dialog>
    </header>
  )
}