import type { AnchorHTMLAttributes } from 'react'
import { Link, useNavigate, type LinkProps } from 'react-router-dom'
import { useViewNavigate } from '@/lib/viewTransition'

type AppLinkProps = LinkProps & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'>

/**
 * 站内链接：普通左键点击走视图过渡导航；
 * ⌘/Ctrl/中键点击、新窗口打开、外部链接等保持浏览器默认行为。
 *
 * 注意：在模态 <dialog> 内触发的跳转请传 viewTransition={false}，
 * 弹层关闭与同文档视图过渡叠加时浏览器会跳过过渡并中断这次导航。
 */
export function AppLink({ to, onClick, reloadDocument, viewTransition = true, ...rest }: AppLinkProps) {
  const viewNavigate = useViewNavigate()
  const navigate = useNavigate()

  return (
    <Link
      to={to}
      reloadDocument={reloadDocument}
      {...rest}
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
