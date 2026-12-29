import { AppLink } from '@/components/ui/AppLink'
import { Icon } from '@/components/ui/Icon'
import { Logo } from '@/components/ui/Logo'
import { ThemeSwitcher } from '@/components/ui/ThemeSwitcher'
import { colleges } from '@/data/colleges'
import { university } from '@/data/school'

const QUICK_LINKS = [
  { label: '学校概况', to: '/about' },
  { label: '院系设置', to: '/schools' },
  { label: '招生就业', to: '/admissions' },
  { label: '新闻中心', to: '/news' },
  { label: '校园生活', to: '/campus' },
]

const SERVICE_LINKS = [
  { label: '教务系统', to: '/jwxt' },
  { label: '本科招生', to: '/admissions#undergraduate' },
  { label: '研究生招生', to: '/admissions#graduate' },
  { label: '就业服务', to: '/admissions#employment' },
  { label: '校园风光', to: '/campus#gallery' },
  { label: '图书馆', to: '/campus#library' },
]

export function Footer() {
  return (
    <footer className="site-footer on-dark">
      <div className="container footer-main">
        <div className="footer-about">
          <div className="footer-brand">
            <span className="footer-logo">
              <Logo size={52} title="" />
            </span>
            <div>
              <strong>{university.name}</strong>
              <span lang="en">{university.nameEn}</span>
            </div>
          </div>
          <p>{university.introShort}</p>
          <ul className="footer-contact">
            <li>
              <Icon name="mapPin" size={16} />
              <span>
                {university.address}（邮编 {university.postalCode}）
              </span>
            </li>
            <li>
              <Icon name="phone" size={16} />
              <span>{university.phone}</span>
            </li>
            <li>
              <Icon name="mail" size={16} />
              <span>{university.email}</span>
            </li>
          </ul>
        </div>

        <nav className="footer-col" aria-label="快速导航">
          <h2>快速导航</h2>
          <ul>
            {QUICK_LINKS.map((link) => (
              <li key={link.to}>
                <AppLink to={link.to}>{link.label}</AppLink>
              </li>
            ))}
          </ul>
        </nav>

        <nav className="footer-col" aria-label="院系设置">
          <h2>院系设置</h2>
          <ul>
            {colleges.map((college) => (
              <li key={college.slug}>
                <AppLink to={`/schools/${college.slug}`}>{college.name}</AppLink>
              </li>
            ))}
          </ul>
        </nav>

        <nav className="footer-col" aria-label="服务入口">
          <h2>服务入口</h2>
          <ul>
            {SERVICE_LINKS.map((link) => (
              <li key={link.label}>
                <AppLink to={link.to}>{link.label}</AppLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="container footer-bottom">
        <div className="footer-bottom__meta">
          <p>© 2026 漕河大学 · 保留所有权利</p>
          <ThemeSwitcher tone="dark" />
        </div>
        <p className="footer-disclaimer">
          本站为前端演示项目：校名、人物、新闻、数据与图片均为虚构或 AI 生成，与任何真实机构无关。
        </p>
      </div>
    </footer>
  )
}