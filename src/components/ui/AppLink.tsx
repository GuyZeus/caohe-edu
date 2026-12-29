import type { AnchorHTMLAttributes } from 'react'
import { Link, type LinkProps } from 'react-router-dom'
import { useViewNavigate } from '@/lib/viewTransition'

type AppLinkProps = LinkProps & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'>

/**
 * 站内链接：普通左键点击走视图过渡导航；
 * ⌘/Ctrl/中键点击、新窗口打开、外部链接等保持浏览器默认行为。
 */
export function AppLink({ to, onClick, reloadDocument, ...rest }: AppLinkProps) {
  const viewNavigate = useViewNavigate()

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
        viewNavigate(to)
      }}
    />
  )
}