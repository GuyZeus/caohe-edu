import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { AppLink } from '@/components/ui/AppLink'
import { Icon, type IconName } from '@/components/ui/Icon'
import { Logo } from '@/components/ui/Logo'
import { ThemeSwitcher } from '@/components/ui/ThemeSwitcher'
import { currentTerm } from '@/data/courses'
import { demoStudent } from '@/data/student'
import { useJwxt } from '@/hooks/useJwxt'
import { ToastRegion } from './ToastRegion'

const NAV: Array<{ to: string; label: string; icon: IconName; end?: boolean }> = [
  { to: '/jwxt', label: '学业概览', icon: 'grid', end: true },
  { to: '/jwxt/courses', label: '选课中心', icon: 'book' },
  { to: '/jwxt/schedule', label: '我的课表', icon: 'calendar' },
  { to: '/jwxt/exams', label: '考试安排', icon: 'fileText' },
  { to: '/jwxt/grades', label: '成绩查询', icon: 'award' },
  { to: '/jwxt/profile', label: '个人信息', icon: 'user' },
]

const TERM_STAGE_LABEL = '选课进行中'

/** 教务系统受保护布局：未登录访问任意 /jwxt 子页面都会重定向到登录页并携带回跳地址 */
export function JwxtLayout() {
  const { isAuthenticated, logout } = useJwxt()
  const location = useLocation()

  if (!isAuthenticated) {
    const from = `${location.pathname}${location.search}`
    const target = from.startsWith('/jwxt') && !from.startsWith('/jwxt/login') ? from : '/jwxt'
    return <Navigate to={`/jwxt/login?from=${encodeURIComponent(target)}`} replace />
  }

  return (
    <div className="jw-shell">
      <a className="skip-link" href="#jw-main">
        跳过导航，直达正文
      </a>

      <aside className="jw-sidebar on-dark">
        <AppLink to="/jwxt" className="jw-brand">
          <span className="jw-brand__logo">
            <Logo size={40} title="" />
          </span>
          <span>
            <strong>教务系统</strong>
            <small>漕河大学 · 学生端</small>
          </span>
        </AppLink>

        <nav className="jw-nav" aria-label="教务系统导航">
          <ul>
            {NAV.map((item) => {
              const active = item.end
                ? location.pathname === item.to
                : location.pathname === item.to || location.pathname.startsWith(`${item.to}/`)
              return (
                <li key={item.to}>
                  <AppLink to={item.to} className="jw-nav__link" aria-current={active ? 'page' : undefined}>
                    <Icon name={item.icon} size={18} />
                    {item.label}
                  </AppLink>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="jw-sidebar__foot">
          <ThemeSwitcher tone="dark" className="jw-sidebar__theme" />
          <p className="jw-sidebar__term">
            <Icon name="calendar" size={15} />
            <span>{currentTerm.label}</span>
          </p>
          <AppLink to="/" className="jw-sidebar__link">
            <Icon name="globe" size={16} />
            返回学校官网
          </AppLink>
          <button type="button" className="jw-sidebar__link" onClick={logout}>
            <Icon name="logout" size={16} />
            退出登录
          </button>
        </div>
      </aside>

      <div className="jw-body">
        <header className="jw-topbar">
          <div className="jw-topbar__title">
            <span className="tag">{currentTerm.shortLabel}</span>
            <span className="jw-topbar__hint">{TERM_STAGE_LABEL}</span>
          </div>
          <div className="jw-topbar__user">
            <span className="jw-avatar" aria-hidden="true">
              {demoStudent.name.slice(0, 1)}
            </span>
            <span className="jw-topbar__who">
              <strong>{demoStudent.name}</strong>
              <small>
                {demoStudent.id} · {demoStudent.major}
              </small>
            </span>
          </div>
        </header>

        <main id="jw-main" className="jw-main" tabIndex={-1}>
          <Outlet />
        </main>

        <footer className="jw-footer">
          <p>本教务系统为前端演示，所有数据均为虚构，不会提交至任何服务器。</p>
        </footer>
      </div>

      <ToastRegion />
    </div>
  )
}