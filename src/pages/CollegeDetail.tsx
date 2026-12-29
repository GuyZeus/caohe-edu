import { useParams } from 'react-router-dom'
import { AppLink } from '@/components/ui/AppLink'
import { Icon } from '@/components/ui/Icon'
import { NewsCard } from '@/components/ui/NewsCard'
import { PageHero } from '@/components/ui/PageHero'
import { ResponsiveImage } from '@/components/ui/ResponsiveImage'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { getCollege } from '@/data/colleges'
import { getCollegeExtra } from '@/data/collegeExtras'
import { newsSorted } from '@/data/news'
import { usePageTitle } from '@/hooks/usePageTitle'
import { absoluteAssetUrl, canonicalUrl, getSiteUrl, type SeoOptions } from '@/lib/seo'

export default function CollegeDetail() {
  const { slug } = useParams()
  const college = getCollege(slug)
  const seo: SeoOptions | undefined = college
    ? {
        description: college.intro,
        image: college.image,
        imageAlt: `${college.name}校园与教学环境`,
        jsonLd: [
          {
            '@context': 'https://schema.org',
            '@type': 'CollegeOrUniversity',
            name: college.name,
            alternateName: college.nameEn,
            description: college.intro,
            url: canonicalUrl(`/schools/${college.slug}`),
            image: absoluteAssetUrl(college.image),
            foundingDate: String(college.founded),
            parentOrganization: { '@type': 'CollegeOrUniversity', name: '漕河大学', url: getSiteUrl() },
            address: {
              '@type': 'PostalAddress',
              streetAddress: '漕河新区学府大道 1 号',
              addressLocality: '保定市',
              addressRegion: '河北省',
              addressCountry: 'CN',
            },
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: '首页', item: getSiteUrl() },
              { '@type': 'ListItem', position: 2, name: '院系设置', item: canonicalUrl('/schools') },
              { '@type': 'ListItem', position: 3, name: college.name, item: canonicalUrl(`/schools/${college.slug}`) },
            ],
          },
        ],
      }
    : undefined
  usePageTitle(college ? college.name : '未找到学院', seo)

  if (!college) {
    return (
      <section className="section">
        <div className="container">
          <div className="empty-state">
            <Icon name="info" size={36} />
            <strong>未找到该学院</strong>
            <p>页面可能已调整，请返回院系设置查看全部学院。</p>
            <AppLink to="/schools" className="btn btn--primary">
              返回院系设置
            </AppLink>
          </div>
        </div>
      </section>
    )
  }

  const relatedNews = newsSorted.filter((item) => item.college === college.slug).slice(0, 3)
  const extra = getCollegeExtra(college.slug)

  return (
    <>
      <PageHero
        eyebrow={college.nameEn}
        title={college.name}
        desc={college.tagline}
        image={college.image}
        crumbs={[{ label: '首页', to: '/' }, { label: '院系设置', to: '/schools' }, { label: college.name }]}
      >
        <dl className="page-hero__facts">
          <div>
            <dt>学科门类</dt>
            <dd>{college.category}</dd>
          </div>
          <div>
            <dt>建院年份</dt>
            <dd className="tnum">{college.founded} 年</dd>
          </div>
          <div>
            <dt>本科专业</dt>
            <dd className="tnum">{college.majors.length} 个</dd>
          </div>
          <div>
            <dt>在校学生</dt>
            <dd className="tnum">{college.students}</dd>
          </div>
        </dl>
      </PageHero>

      {/* 学院简介 */}
      <section className="section college-overview" aria-labelledby="college-overview-title">
        <div className="container college-overview__grid">
          <div className="college-overview__text">
            <p className="eyebrow">Overview</p>
            <h2 id="college-overview-title">学院简介</h2>
            <p className="college-overview__lead">{college.intro}</p>
            <ul className="college-highlights">
              {college.highlights.map((item) => (
                <li key={item}>
                  <Icon name="check" size={18} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="college-dean">
              <span className="college-dean__avatar" aria-hidden="true">
                {college.dean.slice(0, 1)}
              </span>
              <div>
                <p className="college-dean__role">院长</p>
                <p className="college-dean__name">{college.dean}</p>
              </div>
              <span className="tag tag--gold">专任教师 {college.faculty}</span>
            </div>
          </div>
          <figure className="college-overview__figure">
            <ResponsiveImage src={college.image} alt={`${college.name}相关校园风光`} loading="lazy" sizes="(max-width: 900px) 100vw, 50vw" />
            <figcaption>{college.name} · {college.tagline}</figcaption>
          </figure>
        </div>
      </section>

      {/* 本科专业 */}
      <section className="section section--alt college-majors" aria-labelledby="college-majors-title">
        <div className="container">
          <SectionHeader
            id="college-majors-title"
            eyebrow="Undergraduate Programs"
            title="本科专业"
            desc={`${college.majors.length} 个本科专业，学制四年，授予相应学士学位。`}
          />
          <ul className="major-list">
            {college.majors.map((major, index) => (
              <li key={major.name} className="major-card reveal">
                <div className="major-card__head">
                  <span className="major-card__num tnum" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div>
                    <h3>{major.name}</h3>
                    <p className="major-card__meta">
                      {major.years} 年制 · {major.degree}
                    </p>
                  </div>
                </div>
                <details className="major-card__details">
                  <summary>
                    培养目标 · 核心课程 · 就业方向
                    <Icon name="chevronDown" size={16} />
                  </summary>
                  <div className="major-card__detail-body">
                    <div className="major-card__detail">
                      <h4>培养目标</h4>
                      <p>{major.intro}</p>
                    </div>
                    <div className="major-card__detail">
                      <h4>核心课程</h4>
                      <ul className="major-card__courses">
                        {major.courses.map((course) => (
                          <li key={course}>{course}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="major-card__detail">
                      <h4>就业方向</h4>
                      <ul className="major-card__careers">
                        {extra.careers.map((career) => (
                          <li key={career}>
                            <Icon name="check" size={14} />
                            <span>{career}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </details>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 师资团队 */}
      <section className="section college-faculty" aria-labelledby="college-faculty-title">
        <div className="container">
          <SectionHeader
            id="college-faculty-title"
            eyebrow="Faculty"
            title="师资团队"
            desc={`学院现有专任教师 ${college.faculty}，以下为部分教师代表。`}
          />
          <ul className="faculty-grid">
            {extra.facultyMembers.map((member) => (
              <li key={member.name} className="faculty-card reveal">
                <span className="faculty-card__avatar" aria-hidden="true">
                  {member.name.slice(0, 1)}
                </span>
                <div>
                  <h3>{member.name}</h3>
                  <p className="faculty-card__title">{member.title}</p>
                  <p className="faculty-card__field">{member.field}</p>
                  <p className="faculty-card__achievement">{member.achievement}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 科研平台与成果 */}
      <section className="section section--alt college-research" aria-labelledby="college-research-title">
        <div className="container">
          <SectionHeader
            id="college-research-title"
            eyebrow="Research"
            title="科研平台与成果"
            desc="聚焦区域重大需求，以平台建设带动有组织科研。"
          />
          <ul className="research-list">
            {extra.research.map((item) => (
              <li key={item.title} className="research-card reveal">
                <span className="tag tag--gold">{item.level}</span>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 学院动态 */}
      {relatedNews.length > 0 ? (
        <section className="section college-news" aria-labelledby="college-news-title">
          <div className="container">
            <SectionHeader
              id="college-news-title"
              eyebrow="News"
              title="学院动态"
              action={
                <AppLink to="/news" className="text-link">
                  进入新闻中心
                  <Icon name="arrowRight" size={16} />
                </AppLink>
              }
            />
            <div className="news-grid news-grid--3">
              {relatedNews.map((item) => (
                <NewsCard key={item.id} item={item} showSummary headingLevel="h3" />
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  )
}