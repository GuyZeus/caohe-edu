import { Component, type ErrorInfo, type ReactNode } from 'react'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
}

/**
 * 最外层错误边界：捕获路由与全局 Provider 之外的渲染异常，避免整页白屏。
 * 样式直接复用 404 页的 .not-found 类（由全局 CSS 提供，不依赖任何上下文）。
 */
export class RootErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(): State {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[漕河大学] 应用渲染出错：', error, info.componentStack)
  }

  render() {
    if (!this.state.hasError) return this.props.children

    return (
      <main id="main-content">
        <section className="section not-found" role="alert">
          <div className="container not-found__inner">
            <p className="not-found__code tnum" aria-hidden="true">
              出错
            </p>
            <p className="eyebrow">Unexpected Error</p>
            <h1>页面暂时无法显示</h1>
            <p className="not-found__desc">
              应用在运行时遇到了意外错误。请尝试重新加载页面，如果问题仍然存在，可以稍后再来。
            </p>
            <div className="not-found__actions">
              <button type="button" className="btn btn--primary" onClick={() => window.location.reload()}>
                重新加载页面
              </button>
              <a className="btn btn--outline" href={import.meta.env.BASE_URL}>
                返回首页
              </a>
            </div>
          </div>
        </section>
      </main>
    )
  }
}
