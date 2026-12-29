import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { AppLink } from '@/components/ui/AppLink'
import { Icon } from '@/components/ui/Icon'
import { Logo } from '@/components/ui/Logo'
import { university } from '@/data/school'
import { useLightDismiss } from '@/hooks/useLightDismiss'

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
  const drawerRef = useRef<HTMLDialogElement>(null)
  const searchRef = useRef<HTMLDialogElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)
  useLightDismiss(drawerRef)
  useLightDismiss(searchRef)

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
      requestAnimationFrame(() => searchInputRef.current?.focus())
    }
    if (!searchOpen && dialog.open) dialog.close()
  }, [searchOpen])

  const closeDrawer = () => setDrawerOpen(false)

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const q = query.trim()
    /* 模态弹窗内不使用视图过渡：弹层关闭与视图过渡叠加时浏览器会跳过过渡并中断导航 */
    navigate(q ? `/news?q=${encodeURIComponent(q)}` : '/news')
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
          <AppLink to="/" className="brand" aria-label="漕河大学首页">
            <Logo size={46} title="" />
            <span className="brand__text" aria-hidden="true">
              <span className="brand__name">{university.name}</span>
              <span className="brand__en" lang="en">
                {university.nameEn}
              </span>
            </span>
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

      {/* 站内搜索 */}
      <dialog
        ref={searchRef}
        className="search-dialog"
        aria-labelledby="site-search-title"
        onClose={() => setSearchOpen(false)}
      >
        <search>
          <form className="search-dialog__form" role="search" onSubmit={handleSearchSubmit}>
            <div className="search-dialog__head">
              <h2 id="site-search-title" className="search-dialog__title">
                搜索漕河大学
              </h2>
              <button type="button" className="icon-btn" aria-label="关闭搜索" onClick={() => setSearchOpen(false)}>
                <Icon name="close" size={20} />
              </button>
            </div>
            <div className="search-dialog__row">
              <input
                ref={searchInputRef}
                type="search"
                name="q"
                className="input"
                placeholder="输入关键词，如：招生、论坛、选课…"
                aria-label="搜索关键词"
                autoComplete="off"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
              <button type="submit" className="btn btn--primary">
                <Icon name="search" size={18} />
                搜索
              </button>
            </div>
            <p className="search-dialog__hint">将为你检索新闻中心的要闻、科研、校园文化与通知公告。</p>
          </form>
        </search>
      </dialog>
    </header>
  )
}
