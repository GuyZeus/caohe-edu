import { useCallback } from 'react'
import { flushSync } from 'react-dom'
import { useNavigate, type NavigateOptions, type To } from 'react-router-dom'
import { prefersReducedMotion } from './a11y'

type ViewTransitionDocument = Document & {
  startViewTransition?: (callback: () => void | Promise<void>) => { finished: Promise<void> }
}

/**
 * 带「同文档视图过渡」的编程式导航。
 * - 浏览器支持 document.startViewTransition → 新页面以淡入上移动画切入
 * - 不支持或用户偏好减少动效 → 直接切换，不阻塞导航
 */
export function useViewNavigate() {
  const navigate = useNavigate()

  return useCallback(
    (to: To, options?: NavigateOptions) => {
      const doc = document as ViewTransitionDocument
      if (typeof doc.startViewTransition !== 'function' || prefersReducedMotion()) {
        navigate(to, options)
        return
      }
      doc.startViewTransition(() => {
        let result: void | Promise<void> = undefined
        flushSync(() => {
          result = navigate(to, options)
        })
        return result
      })
    },
    [navigate],
  )
}