import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { applySeo, getRoutePath, type SeoOptions } from '@/lib/seo'

/**
 * 为每个页面设置唯一的 document.title，并同步 description、canonical、
 * Open Graph / Twitter 卡片与 JSON-LD；页面可通过第二个参数补充页面级信息。
 */
export function usePageTitle(title?: string, seo?: SeoOptions) {
  const location = useLocation()
  const seoKey = seo ? JSON.stringify(seo) : ''

  useEffect(() => {
    const parsed = seoKey ? (JSON.parse(seoKey) as SeoOptions) : {}
    applySeo({
      ...parsed,
      title,
      path: getRoutePath(location.pathname),
    })
  }, [title, location.pathname, seoKey])
}