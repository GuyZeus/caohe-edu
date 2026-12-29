import { useEffect } from 'react'

const SITE_NAME = '漕河大学'
const DEFAULT_TITLE = '漕河大学 · 上善若水 厚德致远'

/** 为每个页面设置唯一的 document.title（标题为空时使用默认首页标题） */
export function usePageTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} · ${SITE_NAME}` : DEFAULT_TITLE
  }, [title])
}