import { isRouteErrorResponse, useRouteError } from 'react-router-dom'
import { Icon } from '@/components/ui/Icon'
import { usePageTitle } from '@/hooks/usePageTitle'

const CHUNK_ERROR = /dynamically imported module|Importing a module script failed|Failed to fetch/i

interface ErrorCopy {
  code: string
  eyebrow: string
  title: string
  desc: string
}

function describeError(error: unknown): ErrorCopy {
  if (isRouteErrorResponse(error)) {
    return {
      code: String(error.status),
      eyebrow: 'Route Error',
      title: error.status === 404 ? '这条河道没有通往任何页面' : '页面加载遇到了问题',
      desc: error.statusText || '请稍后重试，或返回首页继续浏览。',
    }
  }
  const message = error instanceof Error ? error.message : ''
  if (CHUNK_ERROR.test(message)) {
    return {
      code: '离线',
      eyebrow: 'Loading Failed',
      title: '页面资源没有加载成功',
      desc: '可能是网络不稳定，或网站刚刚发布了新版本。请点击「重新加载页面」再试一次。',
    }
  }
  return {
    code: '出错',
    eyebrow: 'Unexpected Error',
    title: '页面暂时无法显示',
    desc: '页面在渲染时遇到了意外错误。你可以重新加载页面，或先返回首页继续浏览其他内容。',
  }
}

/** 路由级错误边界：页面加载或渲染抛错时展示的友好错误页 */
export default function RouteError() {
  usePageTitle('页面出错了')
  const error = useRouteError()
  const copy = describeError(error)

  return (
    <section className="section not-found" role="alert">
      <div className="container not-found__inner">
        <p className="not-found__code tnum" aria-hidden="true">
          {copy.code}
        </p>
        <p className="eyebrow">{copy.eyebrow}</p>
        <h1>{copy.title}</h1>
        <p className="not-found__desc">{copy.desc}</p>
        <div className="not-found__actions">
          <button type="button" className="btn btn--primary" onClick={() => window.location.reload()}>
            <Icon name="arrowRight" size={17} />
            重新加载页面
          </button>
          <a className="btn btn--outline" href={import.meta.env.BASE_URL}>
            <Icon name="cap" size={17} />
            返回首页
          </a>
        </div>
      </div>
    </section>
  )
}
