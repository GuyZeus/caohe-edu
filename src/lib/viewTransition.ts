import { useCallback } from 'react'
import { flushSync } from 'react-dom'
import { useNavigate, type NavigateOptions, type To } from 'react-router-dom'
import { prefersReducedMotion } from './a11y'

interface ViewTransitionHandle {
  finished: Promise<void>
  ready?: Promise<void>
  skipTransition?: () => void
}

type ViewTransitionDocument = Document & {
  startViewTransition?: (callback: () => void) => ViewTransitionHandle
}

/** 兜底等待上限：超过后不再等待浏览器的过渡回调，直接完成导航 */
const TRANSITION_FALLBACK_MS = 350

/**
 * 带「同文档视图过渡」的编程式导航。
 * - 浏览器支持 document.startViewTransition → 新页面以淡入上移动画切入
 * - 不支持或用户偏好减少动效 → 直接切换，不阻塞导航
 *
 * 两处防呆：
 * 1. 更新回调保持同步，且不把 navigate() 返回的 Promise 交给浏览器
 *    （懒加载路由就绪前该 Promise 不会 resolve，浏览器会跳过过渡并报 AbortError）。
 * 2. 页面处于后台、被节流或渲染管线停摆时，浏览器可能迟迟不调用更新回调；
 *    超时后直接导航并跳过这次过渡，保证点击链接永远能到达目标页面。
 */
export function useViewNavigate() {
  const navigate = useNavigate()

  return useCallback(
    (to: To, options?: NavigateOptions) => {
      let started = false
      const run = () => {
        if (started) return
        started = true
        flushSync(() => {
          navigate(to, options)
        })
      }

      const doc = document as ViewTransitionDocument
      if (typeof doc.startViewTransition !== 'function' || prefersReducedMotion()) {
        run()
        return
      }

      let transition: ViewTransitionHandle
      try {
        transition = doc.startViewTransition(run)
        /* 跳过的过渡会让这两个 Promise 以 AbortError 拒绝，提前接住避免控制台报未处理异常 */
        transition.finished.catch(() => {})
        transition.ready?.catch(() => {})
      } catch {
        run()
        return
      }

      window.setTimeout(() => {
        if (started) return
        run()
        try {
          transition.skipTransition?.()
        } catch {
          /* 过渡已结束则忽略 */
        }
      }, TRANSITION_FALLBACK_MS)
    },
    [navigate],
  )
}
