import { AppLink } from '@/components/ui/AppLink'
import { Icon } from '@/components/ui/Icon'
import { NewsCard } from '@/components/ui/NewsCard'
import { ResponsiveImage } from '@/components/ui/ResponsiveImage'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { gallery } from '@/data/campus'
import { colleges } from '@/data/colleges'
import { img } from '@/data/images'
import { newsSorted } from '@/data/news'
import { university } from '@/data/school'
import { usePageTitle } from '@/hooks/usePageTitle'
import { collegeIcon } from '@/lib/collegeIcon'
import { formatDateDot } from '@/lib/format'
import { absoluteAssetUrl, getSiteUrl, type SeoOptions } from '@/lib/seo'

const featuredNews = newsSorted.filter((item) => item.featured)
const notices = newsSorted.filter((item) => item.category === '通知公告')
const campusShots = [gallery[2], gallery[3], gallery[4], gallery[5]]

const HOME_SEO: SeoOptions = {
  description: university.introShort,
  jsonLd: [
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: university.name,
      alternateName: university.nameEn,
      url: getSiteUrl(),
      inLanguage: 'zh-CN',
      description: university.introShort,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'CollegeOrUniversity',
      name: university.name,
      alternateName: university.nameEn,
      url: getSiteUrl(),
      logo: absoluteAssetUrl('icons/icon-512.png'),
      image: absoluteAssetUrl(),
      description: university.introShort,
      foundingDate: String(university.founded),
      motto: university.motto,
      telephone: university.phone,
      email: university.email,
      address: {
        '@type': 'PostalAddress',
        streetAddress: university.address,
        addressLocality: '保定市',
        addressRegion: '河北省',
        postalCode: university.postalCode,
        addressCountry: 'CN',
      },
    },
  ],
}

export default function Home() {
  usePageTitle(undefined, HOME_SEO)

  return (
    <>
      {/* ---------- Hero ---------- */}
      <section className="home-hero on-dark" aria-labelledby="home-hero-title">
        <ResponsiveImage
          className="home-hero__img"
          src={img.heroCampus}
          alt="漕河大学校园航拍：漕河蜿蜒环抱校园，河畔是图书馆与成片草坪"
          sizes="100vw"
          fetchPriority="high"
        />
        <div className="home-hero__overlay" aria-hidden="true" />
        <div className="container home-hero__inner">
          <p className="eyebrow">因河而生 · 依水而兴</p>
          <h1 id="home-hero-title" className="home-hero__title">
            漕河大学
          </h1>
          <p className="home-hero__motto">{university.motto}</p>
          <p className="home-hero__desc">{university.introShort}</p>
          <div className="home-hero__actions">
            <AppLink to="/schools" className="btn btn--gold btn--lg">
              探索九大学院
              <Icon name="arrowRight" size={18} />
            </AppLink>
            <AppLink to="/jwxt" className="btn btn--outline-light btn--lg">
              进入教务系统
              <Icon name="arrowUpRight" size={18} />
            </AppLink>
          </div>
          <p className="home-hero__meta">河北省保定市 · 始建于 1952 年 · 省属重点建设高校</p>
        </div>
        <div className="container home-hero__stats-wrap">
          <dl className="home-hero__stats">
            {university.stats.map((stat) => (
              <div key={stat.label} className="home-stat">
                <dt className="home-stat__label">{stat.label}</dt>
                <dd className="home-stat__value tnum">
                  {stat.value}
                  <span>{stat.unit}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ---------- 要闻与公告 ---------- */}
      <section className="section home-news" aria-labelledby="home-news-title">
        <div className="container">
          <SectionHeader
            id="home-news-title"
            eyebrow="News & Notices"
            title="学校要闻"
            desc="记录漕河人前行的每一步，见证学校发展的每一个重要时刻。"
            action={
              <AppLink to="/news" className="text-link">
                全部新闻
                <Icon name="arrowRight" size={16} />
              </AppLink>
            }
          />
          <div className="home-news__grid">
            <div className="home-news__main">
              {featuredNews[0] ? (
                <NewsCard item={featuredNews[0]} variant="row" showSummary headingLevel="h3" className="home-news__lead" />
              ) : null}
              <div className="home-news__pair">
                {featuredNews.slice(1, 3).map((item) => (
                  <NewsCard key={item.id} item={item} showSummary headingLevel="h3" />
                ))}
              </div>
            </div>

            <aside className="home-news__side" aria-labelledby="home-notice-title">
              <div className="notice-panel">
                <div className="notice-panel__head">
                  <h3 id="home-notice-title" className="notice-panel__title">
                    <Icon name="fileText" size={20} />
                    通知公告
                  </h3>
                  <AppLink to="/news?cat=%E9%80%9A%E7%9F%A5%E5%85%AC%E5%91%8A" className="text-link">
                    更多
                    <Icon name="arrowRight" size={14} />
                  </AppLink>
                </div>
                <ul className="notice-list">
                  {notices.slice(0, 6).map((item) => (
                    <li key={item.id}>
                      <AppLink to={`/news/${item.id}`} className="notice-item">
                        <span className="notice-item__date tnum" aria-hidden="true">
                          <strong>{item.date.slice(8, 10)}</strong>
                          <span>{Number(item.date.slice(5, 7))} 月</span>
                        </span>
                        <span className="notice-item__body">
                          <span className="notice-item__title">{item.title}</span>
                          <span className="notice-item__meta">
                            <time dateTime={item.date}>{formatDateDot(item.date)}</time> · {item.source}
                          </span>
                        </span>
                      </AppLink>
                    </li>
                  ))}
                </ul>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* ---------- 九大学院 ---------- */}
      <section className="section section--alt home-schools" aria-labelledby="home-schools-title">
        <div className="container">
          <SectionHeader
            id="home-schools-title"
            eyebrow="Schools & Colleges"
            title="九大学院"
            desc="以工学为主，理、工、文、经、管、法、艺、教多学科协调发展。"
            action={
              <AppLink to="/schools" className="text-link">
                查看院系设置
                <Icon name="arrowRight" size={16} />
              </AppLink>
            }
          />
          <ul className="home-schools__grid">
            {colleges.map((college, index) => (
              <li key={college.slug}>
                <AppLink to={`/schools/${college.slug}`} className="home-school-card">
                  <span className="home-school-card__top">
                    <span className="home-school-card__num tnum">{String(index + 1).padStart(2, '0')}</span>
                    <span className="home-school-card__icon">
                      <Icon name={collegeIcon[college.slug] ?? 'book'} size={22} />
                    </span>
                  </span>
                  <span className="home-school-card__name">{college.name}</span>
                  <span className="home-school-card__en" lang="en">
                    {college.nameEn}
                  </span>
                  <span className="home-school-card__tagline">
                    {college.tagline}
                    <Icon name="arrowRight" size={14} />
                  </span>
                </AppLink>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- 招生 banner ---------- */}
      <section className="section section--tight home-admission-wrap" aria-labelledby="home-admission-title">
        <div className="container">
          <div className="home-admission on-dark">
            <div className="home-admission__main">
              <p className="eyebrow">Admissions 2027</p>
              <h2 id="home-admission-title" className="home-admission__title">
                2027 年本科招生全面启动
              </h2>
              <p>
                52 个本科专业、5600 个招生计划，新增“智慧水利”“人工智能”两个招生方向。欢迎报考漕河大学，与我们一起守护一河清水，奔赴星辰大海。
              </p>
              <div className="home-admission__actions">
                <AppLink to="/admissions" className="btn btn--gold">
                  查看报考指南
                  <Icon name="arrowRight" size={16} />
                </AppLink>
                <AppLink to="/news/undergraduate-admission-2027" className="btn btn--outline-light">
                  阅读招生简章
                </AppLink>
              </div>
            </div>
            <dl className="home-admission__facts">
              <div>
                <dt>招生计划</dt>
                <dd className="tnum">
                  5600<small>人</small>
                </dd>
              </div>
              <div>
                <dt>本科专业</dt>
                <dd className="tnum">
                  52<small>个</small>
                </dd>
              </div>
              <div>
                <dt>招生咨询热线</dt>
                <dd className="tnum home-admission__phone">0312-555 1952</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* ---------- 校园风光 ---------- */}
      <section className="section home-campus" aria-labelledby="home-campus-title">
        <div className="container">
          <SectionHeader
            id="home-campus-title"
            eyebrow="Campus Life"
            title="在漕河，遇见四季"
            desc="河畔书房、银杏大道、樱花堤与晚霞中的田径场——这里是学习的地方，也是生活的地方。"
            action={
              <AppLink to="/campus" className="text-link">
                走进校园生活
                <Icon name="arrowRight" size={16} />
              </AppLink>
            }
          />
          <ul className="home-campus__strip">
            {campusShots.map((shot) => (
              <li key={shot.title} className="reveal">
                <AppLink to="/campus#gallery" className="home-campus__tile">
                  <ResponsiveImage src={shot.src} alt="" loading="lazy" sizes="(max-width: 720px) 50vw, (max-width: 1100px) 25vw, 300px" />
                  <span className="home-campus__caption">
                    <strong>{shot.title}</strong>
                    <span>{shot.location}</span>
                  </span>
                </AppLink>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  )
}