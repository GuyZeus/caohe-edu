import { PageHero } from '@/components/ui/PageHero'
import { ResponsiveImage } from '@/components/ui/ResponsiveImage'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { Icon } from '@/components/ui/Icon'
import { img } from '@/data/images'
import { university } from '@/data/school'
import { usePageTitle } from '@/hooks/usePageTitle'

export default function About() {
  usePageTitle('学校概况')

  return (
    <>
      <PageHero
        eyebrow="About Caohe University"
        title="学校概况"
        desc="因河而生、依水而兴——一所与水结缘七十余载的省属重点建设高校。"
        image={img.campusGate}
        crumbs={[{ label: '首页', to: '/' }, { label: '学校概况' }]}
      />

      {/* ---------- 学校简介 ---------- */}
      <section className="section about-intro" aria-labelledby="about-intro-title">
        <div className="container about-intro__grid">
          <div className="about-intro__text">
            <p className="eyebrow">Profile</p>
            <h2 id="about-intro-title">漕河大学简介</h2>
            {university.intro.map((paragraph) => (
              <p key={paragraph.slice(0, 12)}>{paragraph}</p>
            ))}
            <dl className="about-stats">
              {university.statsExtended.map((stat) => (
                <div key={stat.label}>
                  <dt>{stat.label}</dt>
                  <dd className="tnum">
                    {stat.value}
                    <span>{stat.unit}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <figure className="about-intro__figure">
            <ResponsiveImage src={img.heroCampus} alt="漕河校区航拍全景：漕河环抱校园" loading="lazy" sizes="(max-width: 900px) 100vw, 50vw" />
            <figcaption>漕河校区 · 漕河环抱的校园</figcaption>
          </figure>
        </div>
      </section>

      {/* ---------- 校训 ---------- */}
      <section className="section section--ink on-dark about-motto" aria-labelledby="about-motto-title">
        <div className="container">
          <div className="about-motto__head">
            <p className="eyebrow">Motto</p>
            <h2 id="about-motto-title">校训 · {university.motto}</h2>
            <p className="about-motto__en" lang="en">
              {university.mottoEn}
            </p>
          </div>
          <ul className="about-motto__grid">
            {university.mottoMeaning.map((item, index) => (
              <li key={item.keyword} className="about-motto__card reveal">
                <span className="about-motto__index tnum" aria-hidden="true">
                  0{index + 1}
                </span>
                <h3>{item.keyword}</h3>
                <p className="about-motto__source">{item.source}</p>
                <p>{item.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- 历史沿革 ---------- */}
      <section className="section about-history" aria-labelledby="about-history-title">
        <div className="container about-history__grid">
          <div className="about-history__aside">
            <SectionHeader
              id="about-history-title"
              eyebrow="History"
              title="历史沿革"
              desc="七十余载，一条与河同行的办学之路。"
            />
            <figure className="about-history__figure">
              <ResponsiveImage src={img.library} alt="漕河大学图书馆中庭" loading="lazy" sizes="(max-width: 900px) 100vw, 42vw" />
            </figure>
          </div>
          <ol className="timeline">
            {university.timeline.map((item) => (
              <li key={item.year} className="timeline__item reveal">
                <span className="timeline__year tnum">{item.year}</span>
                <div className="timeline__body">
                  <h3>{item.title}</h3>
                  <p>{item.desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------- 现任领导 ---------- */}
      <section className="section section--alt about-leaders" aria-labelledby="about-leaders-title">
        <div className="container">
          <SectionHeader
            id="about-leaders-title"
            eyebrow="Leadership"
            title="现任领导"
            desc="注：本页人物为演示用虚构内容。"
          />
          <ul className="leaders-grid">
            {university.leaders.map((leader) => (
              <li key={leader.name} className="leader-card">
                <span className="leader-card__avatar" aria-hidden="true">
                  {leader.name.slice(0, 1)}
                </span>
                <div>
                  <h3>{leader.name}</h3>
                  <p className="leader-card__role">{leader.role}</p>
                  <p className="leader-card__duty">{leader.duty}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- 校区分布 ---------- */}
      <section className="section about-campuses" aria-labelledby="about-campuses-title">
        <div className="container">
          <SectionHeader
            id="about-campuses-title"
            eyebrow="Campuses"
            title="一校两区 · 河湖相映"
            desc="从漕河之滨到白洋淀畔，两个校区各美其美、协同育人。"
          />
          <div className="campus-grid">
            {university.campuses.map((campus) => (
              <article key={campus.name} className="campus-card">
                <div className="campus-card__media">
                  <ResponsiveImage src={campus.image} alt={`${campus.name}校园风光`} loading="lazy" sizes="(max-width: 720px) 100vw, 50vw" />
                  <span className="tag tag--gold">{campus.tag}</span>
                </div>
                <div className="campus-card__body">
                  <h3>{campus.name}</h3>
                  <p className="campus-card__meta">
                    <Icon name="mapPin" size={15} />
                    {campus.address}
                    <span>·</span>
                    {campus.area}
                  </p>
                  <p>{campus.desc}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}