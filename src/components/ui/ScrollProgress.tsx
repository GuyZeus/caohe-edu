import { useEffect, useRef } from 'react'

/**
 * 文章阅读进度条：
 * - 支持 CSS scroll-driven animations 的浏览器：纯 CSS 驱动（见 pages.css）
 * - 不支持的浏览器：用滚动监听回退，更新 --progress 变量
 */
export function ScrollProgress() {
  const barRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const bar = barRef.current
    if (!bar) return
    const supportsScrollTimeline =
      typeof CSS !== 'undefined' && typeof CSS.supports === 'function' && CSS.supports('animation-timeline', 'scroll()')
    if (supportsScrollTimeline) return

    const update = () => {
      const doc = document.documentElement
      const max = doc.scrollHeight - doc.clientHeight
      const progress = max > 0 ? Math.min(1, Math.max(0, doc.scrollTop / max)) : 0
      bar.style.setProperty('--progress', String(progress))
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  return (
    <div className="scroll-progress" ref={barRef} aria-hidden="true">
      <span className="scroll-progress__bar" />
    </div>
  )
}