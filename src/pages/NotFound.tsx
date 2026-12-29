import { AppLink } from '@/components/ui/AppLink'
import { Icon } from '@/components/ui/Icon'
import { usePageTitle } from '@/hooks/usePageTitle'

const LINKS = [
  { label: '返回首页', to: '/', icon: 'arrowRight' as const },
  { label: '新闻中心', to: '/news', icon: 'fileText' as const },
  { label: '院系设置', to: '/schools', icon: 'grid' as const },
  { label: '教务系统', to: '/jwxt', icon: 'cap' as const },
]

export default function NotFound() {
  usePageTitle('页面未找到')

  return (
    <section className="section not-found">
      <div className="container not-found__inner">
        <p className="not-found__code tnum" aria-hidden="true">
          404
        </p>
        <p className="eyebrow">Page Not Found</p>
        <h1>抱歉，这条河道暂时没有通往任何页面</h1>
        <p className="not-found__desc">
          你访问的页面可能已被移除，或者地址输入有误。可以回到首页，也可以从下面的入口继续浏览。
        </p>
        <div className="not-found__actions">
          {LINKS.map((link) => (
            <AppLink key={link.to} to={link.to} className="btn btn--outline">
              <Icon name={link.icon} size={17} />
              {link.label}
            </AppLink>
          ))}
        </div>
      </div>
    </section>
  )
}