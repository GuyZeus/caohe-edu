import { createBrowserRouter } from 'react-router-dom'
import { JwxtLayout } from '@/components/jwxt/JwxtLayout'
import { RootLayout } from '@/components/layout/RootLayout'
import { SiteLayout } from '@/components/layout/SiteLayout'
import Home from '@/pages/Home'
import RouteError from '@/pages/RouteError'
import { pageLoaders } from '@/lib/routePrefetch'

/** 路由级代码分割：除首页外的页面按需加载（与预取共用 pageLoaders 中的同一个 import()） */
const page = (loader: () => Promise<{ default: React.ComponentType }>) => async () => {
  const { default: Component } = await loader()
  return { Component }
}

/**
 * 与 Vite 的 base 保持一致：部署到子路径（如 GitHub Pages 的 /caohe-edu/）时，
 * 路由能正确匹配带前缀的地址。BASE_URL 末尾的斜杠去掉后交给 React Router。
 */
const basename = import.meta.env.BASE_URL.replace(/\/+$/, '') || '/'

export const router = createBrowserRouter(
  [
    {
      element: <RootLayout />,
      errorElement: <RouteError />,
      children: [
        {
          element: <SiteLayout />,
          children: [
            { index: true, element: <Home /> },
            { path: 'about', lazy: page(pageLoaders.about) },
            { path: 'schools', lazy: page(pageLoaders.schools) },
            { path: 'schools/:slug', lazy: page(pageLoaders.collegeDetail) },
            { path: 'admissions', lazy: page(pageLoaders.admissions) },
            { path: 'news', lazy: page(pageLoaders.news) },
            { path: 'news/:id', lazy: page(pageLoaders.newsDetail) },
            { path: 'campus', lazy: page(pageLoaders.campus) },
            { path: '*', lazy: page(pageLoaders.notFound) },
          ],
        },
        {
          path: 'jwxt/login',
          lazy: page(pageLoaders.login),
        },
        {
          path: 'jwxt',
          element: <JwxtLayout />,
          children: [
            { index: true, lazy: page(pageLoaders.overview) },
            { path: 'courses', lazy: page(pageLoaders.courses) },
            { path: 'schedule', lazy: page(pageLoaders.schedule) },
            { path: 'exams', lazy: page(pageLoaders.exams) },
            { path: 'grades', lazy: page(pageLoaders.grades) },
            { path: 'profile', lazy: page(pageLoaders.profile) },
          ],
        },
      ],
    },
  ],
  { basename },
)
