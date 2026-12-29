import { createBrowserRouter } from 'react-router-dom'
import { JwxtLayout } from '@/components/jwxt/JwxtLayout'
import { RootLayout } from '@/components/layout/RootLayout'
import { SiteLayout } from '@/components/layout/SiteLayout'
import Home from '@/pages/Home'

/** 路由级代码分割：除首页外的页面按需加载 */
const page = (loader: () => Promise<{ default: React.ComponentType }>) => async () => {
  const { default: Component } = await loader()
  return { Component }
}

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      {
        element: <SiteLayout />,
        children: [
          { index: true, element: <Home /> },
          { path: 'about', lazy: page(() => import('@/pages/About')) },
          { path: 'schools', lazy: page(() => import('@/pages/Schools')) },
          { path: 'schools/:slug', lazy: page(() => import('@/pages/CollegeDetail')) },
          { path: 'admissions', lazy: page(() => import('@/pages/Admissions')) },
          { path: 'news', lazy: page(() => import('@/pages/News')) },
          { path: 'news/:id', lazy: page(() => import('@/pages/NewsDetail')) },
          { path: 'campus', lazy: page(() => import('@/pages/Campus')) },
          { path: '*', lazy: page(() => import('@/pages/NotFound')) },
        ],
      },
      {
        path: 'jwxt/login',
        lazy: page(() => import('@/pages/jwxt/Login')),
      },
      {
        path: 'jwxt',
        element: <JwxtLayout />,
        children: [
          { index: true, lazy: page(() => import('@/pages/jwxt/Overview')) },
          { path: 'courses', lazy: page(() => import('@/pages/jwxt/Courses')) },
          { path: 'schedule', lazy: page(() => import('@/pages/jwxt/Schedule')) },
          { path: 'grades', lazy: page(() => import('@/pages/jwxt/Grades')) },
          { path: 'profile', lazy: page(() => import('@/pages/jwxt/Profile')) },
        ],
      },
    ],
  },
])