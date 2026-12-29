import { useCallback, useState } from 'react'
import { AppLink } from '@/components/ui/AppLink'
import { Icon } from '@/components/ui/Icon'
import { Lightbox } from '@/components/ui/Lightbox'
import { PageHero } from '@/components/ui/PageHero'
import { ResponsiveImage } from '@/components/ui/ResponsiveImage'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { calendarTypeLabel, campusLife, gallery, schoolCalendar } from '@/data/campus'
import { img } from '@/data/images'
import { usePageTitle } from '@/hooks/usePageTitle'
import { formatMonthDay } from '@/lib/format'

const TIPS = [
  { icon: 'cap' as const, title: '报到注册', desc: '2 月 27 日至 28 日持学生证到所在学院报到注册，3 月 1 日正式上课。' },
  { icon: 'mapPin' as const, title: '到校交通', desc: '乘高铁至保定东站，换乘 K1 路“漕河大学站”下车；自驾请走漕河新区学府大道。' },
  { icon: 'book' as const, title: '校园卡', desc: '校园一卡通可用于食堂、图书馆、游泳馆与门禁，可在“智慧漕大”小程序充值挂失。' },
]

export default function Campus() {
  usePageTitle('校园生活')
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)
  const closeLightbox = useCallback(() => setLightboxIndex(null), [])

  return (
    <>
      <PageHero
        eyebrow="Campus Life"
        title="校园生活"
        desc="河在窗外，书在手边；四季有景，日常有趣。走进漕河人的一天。"
        image={img.springLake}
        crumbs={[{ label: '首页', to: '/' }, { label: '校园生活' }]}
      />

      {/* ---------- 生活板块 ---------- */}
      <section className="section campus-life" aria-labelledby="campus-life-title">
        <div className="container">
          <SectionHeader
            id="campus-life-title"
            eyebrow="Life at Caohe"
            title="在漕河的每一天"
            desc="从清晨的第一节课到夜晚的河畔书房，校园生活由无数个具体而微的瞬间组成。"
          />
          <div className="life-grid">
            {campusLife.map((section, index) => (
              <article
                key={section.id}
                id={section.id === 'study' ? 'library' : undefined}
                className="life-card reveal"
              >
                <div className="life-card__head">
                  <span className="life-card__num tnum" aria-hidden="true">
                    0{index + 1}
                  </span>
                  <div>
                    <h2>{section.title}</h2>
                    <p lang="en">{section.subtitle}</p>
                  </div>
                </div>
                <ul className="life-card__list">
                  {section.items.map((item) => (
                    <li key={item.name}>
                      <strong>{item.name}</strong>
                      <p>{item.desc}</p>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- 校园风光 ---------- */}
      <section id="gallery" className="section section--alt campus-gallery" aria-labelledby="gallery-title">
        <div className="container">
          <SectionHeader
            id="gallery-title"
            eyebrow="Gallery"
            title="校园风光"
            desc="点击任意图片进入灯箱浏览，可用键盘 ← → 切换、Esc 关闭。"
          />
          <ul className="gallery-grid">
            {gallery.map((item, index) => (
              <li
                key={item.title}
                className={
                  index === 0 ? 'gallery-grid__wide' : index === gallery.length - 1 ? 'gallery-grid__last' : undefined
                }
              >
                <button
                  type="button"
                  className="gallery-tile"
                  onClick={() => setLightboxIndex(index)}
                >
                  <ResponsiveImage
                    src={item.src}
                    alt=""
                    loading="lazy"
                    sizes="(max-width: 720px) 100vw, (max-width: 1100px) 50vw, 560px"
                  />
                  <span className="gallery-tile__caption">
                    <span className="visually-hidden">查看大图：</span>
                    <strong>{item.title}</strong>
                    <span>{item.location}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <Lightbox items={gallery} index={lightboxIndex} onClose={closeLightbox} onNavigate={setLightboxIndex} />
      </section>

      {/* ---------- 校历 ---------- */}
      <section id="calendar" className="section campus-calendar" aria-labelledby="calendar-title">
        <div className="container campus-calendar__grid">
          <div>
            <SectionHeader
              id="calendar-title"
              eyebrow="Calendar"
              title="2026–2027 学年 · 第一学期校历"
              desc="记住这些重要的日子，合理安排学习与生活。"
            />
            <ol className="calendar-list">
              {schoolCalendar.map((event) => (
                <li key={event.title} className="calendar-item">
                  <span className={`calendar-item__badge calendar-item__badge--${event.type}`}>
                    {calendarTypeLabel[event.type]}
                  </span>
                  <span className="calendar-item__date tnum">
                    {formatMonthDay(event.date)}
                    {event.end && event.end !== event.date ? ` – ${formatMonthDay(event.end)}` : ''}
                  </span>
                  <span className="calendar-item__title">{event.title}</span>
                </li>
              ))}
            </ol>
          </div>

          <aside className="campus-tip on-dark" aria-labelledby="campus-tip-title">
            <h2 id="campus-tip-title">新生指南</h2>
            <p>初到漕河？这几件事可以提前准备起来。</p>
            <ul className="campus-tip__list">
              {TIPS.map((tip) => (
                <li key={tip.title}>
                  <span className="campus-tip__icon">
                    <Icon name={tip.icon} size={18} />
                  </span>
                  <div>
                    <strong>{tip.title}</strong>
                    <p>{tip.desc}</p>
                  </div>
                </li>
              ))}
            </ul>
            <AppLink to="/admissions" className="btn btn--gold btn--block">
              查看报考指南
            </AppLink>
          </aside>
        </div>
      </section>
    </>
  )
}