import { useEffect, useRef, type AnchorHTMLAttributes } from 'react'
import { Link, useNavigate, type LinkProps } from 'react-router-dom'
import { prefetchRoute } from '@/lib/routePrefetch'
import { useViewNavigate } from '@/lib/viewTransition'

type AppLinkProps = LinkProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & {
    /**
     * 路由预取：
     * - true（默认）：hover / focus / 触摸开始时预取目标页面 chunk
     * - 'visible'：额外在链接进入视口附近时预取（适合首屏之外的卡片、列表）
     * - false：关闭
     */
    preload?: boolean | 'visible'
  }

/**
 * 站内链接：普通左键点击走视图过渡导航；
 * ⌘/Ctrl/中键点击、新窗口打开、外部链接等保持浏览器默认行为。
 *
 * 注意：在模态 <dialog> 内触发的跳转请传 viewTransition={false}，
 * 弹层关闭与同文档视图过渡叠加时浏览器会跳过过渡并中断这次导航。
 */
export function AppLink({
  to,
  onClick,
  onMouseEnter,
  onFocus,
  onTouchStart,
  reloadDocument,
  viewTransition = true,
  preload = true,
  ...rest
}: AppLinkProps) {
  const viewNavigate = useViewNavigate()
  const navigate = useNavigate()
  const linkRef = useRef<HTMLAnchorElement>(null)

  const triggerPrefetch = () => {
    if (preload === false || reloadDocument) return
    prefetchRoute(to)
  }

  const pathKey = typeof to === 'string' ? to : (to.pathname ?? '')
  useEffect(() => {
    if (preload !== 'visible' || reloadDocument) return
    const element = linkRef.current
    if (!element || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          prefetchRoute(to)
          observer.disconnect()
        }
      },
      { rootMargin: '200px 0px' },
    )
    observer.observe(element)
    return () => observer.disconnect()
    // pathKey 代表 to 的路径部分；to 为对象字面量时避免每次渲染重复建立观察器
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preload, reloadDocument, pathKey])

  return (
    <Link
      ref={linkRef}
      to={to}
      reloadDocument={reloadDocument}
      {...rest}
      onMouseEnter={(event) => {
        onMouseEnter?.(event)
        triggerPrefetch()
      }}
      onFocus={(event) => {
        onFocus?.(event)
        triggerPrefetch()
      }}
      onTouchStart={(event) => {
        onTouchStart?.(event)
        triggerPrefetch()
      }}
      onClick={(event) => {
        onClick?.(event)
        if (event.defaultPrevented) return
        if (reloadDocument) return
        if (event.button !== 0 || event.metaKey || event.altKey || event.ctrlKey || event.shiftKey) return

        const target = event.currentTarget.getAttribute('target')
        if (target && target !== '_self') return
        if (typeof to === 'string' && (to.startsWith('http') || to.startsWith('#'))) return

        event.preventDefault()
        if (viewTransition) viewNavigate(to)
        else navigate(to)
      }}
    />
  )
}