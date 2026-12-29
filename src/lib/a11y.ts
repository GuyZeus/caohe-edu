/** 路由切换后把焦点移到主内容区的一级标题，方便键盘与读屏用户定位新页面 */
export function focusMainHeading() {
  const main = document.getElementById('main-content')
  if (!main) return
  const heading = main.querySelector<HTMLElement>('h1') ?? main
  if (!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1')
  heading.focus({ preventScroll: true })
}

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}