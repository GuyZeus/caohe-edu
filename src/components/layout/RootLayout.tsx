import { useEffect, useRef } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { focusMainHeading, prefersReducedMotion } from '@/lib/a11y'

/**
 * 根布局：只负责路由切换后的滚动复位、锚点定位与焦点管理，不渲染任何视觉元素。
 * - 仅 pathname 变化时回到顶部并把焦点移到新页面的一级标题
 * - 查询参数变化（筛选、搜索）不打断阅读位置
 * - 带 #hash 时滚动到对应锚点
 */
export function RootLayout() {
  const location = useLocation()
  const isFirstRender = useRef(true)
  const prevPathname = useRef(location.pathname)

  useEffect(() => {
    const pathnameChanged = prevPathname.current !== location.pathname
    prevPathname.current = location.pathname

    if (location.hash) {
      const id = decodeURIComponent(location.hash.slice(1))
      requestAnimationFrame(() => {
        document.getElementById(id)?.scrollIntoView({
          behavior: prefersReducedMotion() ? 'auto' : 'smooth',
          block: 'start',
        })
      })
    } else if (pathnameChanged || isFirstRender.current) {
      window.scrollTo(0, 0)
    }

    if (pathnameChanged && !isFirstRender.current) {
      requestAnimationFrame(() => focusMainHeading())
    }

    isFirstRender.current = false
  }, [location.pathname, location.hash])

  return <Outlet />
}