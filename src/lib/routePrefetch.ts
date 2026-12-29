import type { ComponentType } from 'react'
import type { To } from 'react-router-dom'

export type PageLoader = () => Promise<{ default: ComponentType }>

/**
 * 所有懒加载页面的统一入口：
 * 路由表与预取逻辑共用同一份 import()，确保浏览器命中的是同一个 chunk，
 * 不会出现「预取了一份、导航又去加载另一份」的情况。
 */
export const pageLoaders = {
  about: () => import('@/pages/About'),
  schools: () => import('@/pages/Schools'),
  collegeDetail: () => import('@/pages/CollegeDetail'),
  admissions: () => import('@/pages/Admissions'),
  news: () => import('@/pages/News'),
  newsDetail: () => import('@/pages/NewsDetail'),
  campus: () => import('@/pages/Campus'),
  notFound: () => import('@/pages/NotFound'),
  login: () => import('@/pages/jwxt/Login'),
  overview: () => import('@/pages/jwxt/Overview'),
  courses: () => import('@/pages/jwxt/Courses'),
  schedule: () => import('@/pages/jwxt/Schedule'),
  exams: () => import('@/pages/jwxt/Exams'),
  grades: () => import('@/pages/jwxt/Grades'),
  profile: () => import('@/pages/jwxt/Profile'),
} satisfies Record<string, PageLoader>

export type PageLoaderKey = keyof typeof pageLoaders

/** 已发起过预取（或已加载）的 loader，避免重复请求 */
const started = new WeakSet<PageLoader>()

function stripBase(pathname: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/+$/, '')
  if (base && pathname.startsWith(`${base}/`)) return pathname.slice(base.length)
  return pathname
}

function normalizePathname(pathname: string): string {
  const pathOnly = pathname.split(/[?#]/, 1)[0] ?? ''
  if (!pathOnly.startsWith('/')) return ''
  const trimmed = stripBase(pathOnly).replace(/\/+$/, '')
  return trimmed || '/'
}

/** 根据站内路径找出对应的懒加载 page loader；非懒加载页（首页）返回 null */
export function loaderForPath(pathname: string): PageLoader | null {
  const path = normalizePathname(pathname)
  switch (path) {
    case '/about':
      return pageLoaders.about
    case '/schools':
      return pageLoaders.schools
    case '/admissions':
      return pageLoaders.admissions
    case '/news':
      return pageLoaders.news
    case '/campus':
      return pageLoaders.campus
    case '/jwxt/login':
      return pageLoaders.login
    case '/jwxt':
      return pageLoaders.overview
    case '/jwxt/courses':
      return pageLoaders.courses
    case '/jwxt/schedule':
      return pageLoaders.schedule
    case '/jwxt/exams':
      return pageLoaders.exams
    case '/jwxt/grades':
      return pageLoaders.grades
    case '/jwxt/profile':
      return pageLoaders.profile
    default:
      break
  }
  if (path.startsWith('/schools/')) return pageLoaders.collegeDetail
  if (path.startsWith('/news/')) return pageLoaders.newsDetail
  return null
}

function toPathname(to: To): string {
  if (typeof to === 'string') return to
  return to.pathname ?? ''
}

/**
 * 预取目标路由的 JS chunk（只触发 import()，不执行导航）。
 * 失败时静默忽略并允许下次重试，真正的加载错误仍由路由错误边界兜底。
 */
export function prefetchRoute(to: To): void {
  const loader = loaderForPath(toPathname(to))
  if (!loader || started.has(loader)) return
  started.add(loader)
  loader().catch(() => {
    started.delete(loader)
  })
}