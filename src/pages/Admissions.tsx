import { AppLink } from '@/components/ui/AppLink'
import { Icon } from '@/components/ui/Icon'
import { PageHero } from '@/components/ui/PageHero'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { SubjectGuide } from '@/components/admissions/SubjectGuide'
import {
  admissionContacts,
  admissionFaqs,
  employment,
  graduate,
  undergraduate,
} from '@/data/admissions'
import { img } from '@/data/images'
import { usePageTitle } from '@/hooks/usePageTitle'

const SUB_NAV = [
  { href: '#undergraduate', label: '本科招生' },
  { href: '#subject-guide', label: '选科助手' },
  { href: '#graduate', label: '研究生招生' },
  { href: '#employment', label: '就业服务' },
  { href: '#faq', label: '常见问题' },
]

export default function Admissions() {
  usePageTitle('招生就业')

  return (
    <>
      <PageHero
        eyebrow="Admissions & Careers"
        title="招生就业"
        desc="从踏入漕河到走向社会，学校为每一位学子提供全程陪伴：本科招生、研究生招生与就业服务一站了解。"
        image={img.campusGate}
        crumbs={[{ label: '首页', to: '/' }, { label: '招生就业' }]}
      />

      <nav className="subnav" aria-label="本页导航">
        <div className="container subnav__inner">
          {SUB_NAV.map((item) => (
            <a key={item.href} href={item.href} className="subnav__link">
              {item.label}
            </a>
          ))}
        </div>
      </nav>

      {/* ---------- 本科招生 ---------- */}
      <section id="undergraduate" className="section admissions-section" aria-labelledby="undergraduate-title">
        <div className="container">
          <SectionHeader
            id="undergraduate-title"
            eyebrow={undergraduate.eyebrow}
            title={undergraduate.title}
            desc={undergraduate.intro}
          />

          <dl className="stat-band">
            {undergraduate.stats.map((stat) => (
              <div key={stat.label} className="stat-band__item">
                <dt>{stat.label}</dt>
                <dd className="tnum">{stat.value}</dd>
              </div>
            ))}
          </dl>

          <h3 className="admissions-h3">招生亮点</h3>
          <div className="program-grid">
            {undergraduate.highlights.map((item) => (
              <article key={item.name} className="program-card">
                <span className="tag tag--gold">{item.tag}</span>
                <h4>{item.name}</h4>
                <p>{item.desc}</p>
              </article>
            ))}
          </div>

          <h3 className="admissions-h3">报考流程</h3>
          <ol className="steps">
            {undergraduate.steps.map((step) => (
              <li key={step.step} className="steps__item">
                <span className="steps__num tnum" aria-hidden="true">
                  {step.step}
                </span>
                <div>
                  <h4>{step.title}</h4>
                  <p>{step.desc}</p>
                </div>
              </li>
            ))}
          </ol>

          <p className="admission-note">
            <Icon name="info" size={18} />
            <span>{undergraduate.scoreNote}</span>
          </p>
        </div>
      </section>

      {/* ---------- 选科助手 ---------- */}
      <section id="subject-guide" className="section admissions-section" aria-labelledby="subject-guide-title">
        <div className="container">
          <SectionHeader
            id="subject-guide-title"
            eyebrow="Subject Guide"
            title="招生选科助手"
            desc="勾选你的选考科目与兴趣方向，快速查看可报本科专业；点击专业或学院即可回到院系详情查看培养信息。"
          />
          <SubjectGuide />
        </div>
      </section>

      {/* ---------- 研究生招生 ---------- */}
      <section id="graduate" className="section section--alt admissions-section" aria-labelledby="graduate-title">
        <div className="container">
          <SectionHeader
            id="graduate-title"
            eyebrow={graduate.eyebrow}
            title={graduate.title}
            desc={graduate.intro}
          />

          <dl className="stat-band stat-band--compact">
            {graduate.stats.map((stat) => (
              <div key={stat.label} className="stat-band__item">
                <dt>{stat.label}</dt>
                <dd className="tnum">{stat.value}</dd>
              </div>
            ))}
          </dl>

          <div className="program-grid program-grid--3">
            {graduate.points.map((point) => (
              <article key={point.title} className="program-card">
                <h3>{point.title}</h3>
                <p>{point.desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- 就业服务 ---------- */}
      <section id="employment" className="section admissions-section" aria-labelledby="employment-title">
        <div className="container">
          <SectionHeader
            id="employment-title"
            eyebrow={employment.eyebrow}
            title={employment.title}
            desc={employment.intro}
          />

          <dl className="stat-band">
            {employment.stats.map((stat) => (
              <div key={stat.label} className="stat-band__item">
                <dt>{stat.label}</dt>
                <dd className="tnum">{stat.value}</dd>
              </div>
            ))}
          </dl>

          <div className="employment-grid">
            <div className="employment-card">
              <h3>
                <Icon name="award" size={20} />
                就业服务举措
              </h3>
              <ul className="check-list">
                {employment.services.map((service) => (
                  <li key={service}>
                    <Icon name="check" size={17} />
                    <span>{service}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="employment-card">
              <h3>
                <Icon name="users" size={20} />
                主要就业单位
              </h3>
              <ul className="employer-list">
                {employment.employers.map((employer) => (
                  <li key={employer}>{employer}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- FAQ 与咨询 ---------- */}
      <section id="faq" className="section section--alt admissions-section" aria-labelledby="faq-title">
        <div className="container admissions-faq__grid">
          <div>
            <SectionHeader
              id="faq-title"
              eyebrow="FAQ"
              title="常见问题"
              desc="点击问题展开答案。同一时间仅展开一项。"
            />
            <div className="faq-list">
              {admissionFaqs.map((faq, index) => (
                <details key={faq.q} name="admission-faq" className="faq-item" open={index === 0}>
                  <summary>
                    <span>{faq.q}</span>
                    <Icon name="plus" size={18} />
                  </summary>
                  <p>{faq.a}</p>
                </details>
              ))}
            </div>
          </div>

          <aside className="contact-card on-dark" aria-labelledby="contact-title">
            <h2 id="contact-title">招生咨询</h2>
            <p>招生办公室的老师将耐心解答你的每一个问题。</p>
            <dl className="contact-card__list">
              <div>
                <dt>
                  <Icon name="phone" size={16} />
                  本科招生热线
                </dt>
                <dd>
                  <a href="tel:03125551952">{admissionContacts.phone}</a>
                </dd>
              </div>
              <div>
                <dt>
                  <Icon name="phone" size={16} />
                  研究生招生
                </dt>
                <dd>
                  <a href="tel:03125551953">{admissionContacts.graduatePhone}</a>
                </dd>
              </div>
              <div>
                <dt>
                  <Icon name="mail" size={16} />
                  电子邮箱
                </dt>
                <dd>{admissionContacts.email}</dd>
              </div>
              <div>
                <dt>
                  <Icon name="mapPin" size={16} />
                  办公地址
                </dt>
                <dd>{admissionContacts.address}</dd>
              </div>
              <div>
                <dt>
                  <Icon name="clock" size={16} />
                  工作时间
                </dt>
                <dd>{admissionContacts.hours}</dd>
              </div>
            </dl>
            <AppLink to="/news/undergraduate-admission-2027" className="btn btn--gold btn--block">
              阅读 2027 年本科招生简章
            </AppLink>
          </aside>
        </div>
      </section>
    </>
  )
}