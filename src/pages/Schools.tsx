import { useSearchParams } from 'react-router-dom'
import { AppLink } from '@/components/ui/AppLink'
import { Icon } from '@/components/ui/Icon'
import { PageHero } from '@/components/ui/PageHero'
import { collegeCategories, colleges, type CollegeCategory } from '@/data/colleges'
import { img } from '@/data/images'
import { usePageTitle } from '@/hooks/usePageTitle'
import { collegeIcon } from '@/lib/collegeIcon'

export default function Schools() {
  usePageTitle('院系设置')

  const [searchParams, setSearchParams] = useSearchParams()
  const catParam = searchParams.get('cat')
  const activeCategory: '全部' | CollegeCategory = collegeCategories.includes(catParam as '全部' | CollegeCategory)
    ? (catParam as '全部' | CollegeCategory)
    : '全部'

  const filtered = activeCategory === '全部' ? colleges : colleges.filter((c) => c.category === activeCategory)

  const setCategory = (cat: '全部' | CollegeCategory) => {
    const next = new URLSearchParams(searchParams)
    if (cat === '全部') next.delete('cat')
    else next.set('cat', cat)
    setSearchParams(next, { replace: true, preventScrollReset: true })
  }

  return (
    <>
      <PageHero
        eyebrow="Schools & Colleges"
        title="院系设置"
        desc="9 个学院、52 个本科专业，覆盖工学、理学、经管、文学、法学、艺术、教育七大学科门类，为你提供多元的成长方向。"
        image={img.campusGate}
        crumbs={[{ label: '首页', to: '/' }, { label: '院系设置' }]}
      >
        <dl className="page-hero__facts">
          <div>
            <dt>学院</dt>
            <dd className="tnum">9 个</dd>
          </div>
          <div>
            <dt>本科专业</dt>
            <dd className="tnum">52 个</dd>
          </div>
          <div>
            <dt>硕士学位授权点</dt>
            <dd className="tnum">28 个</dd>
          </div>
        </dl>
      </PageHero>

      <section className="section schools-list" aria-label="学院列表">
        <div className="container">
          <div className="filter-bar">
            <div className="chip-row" role="group" aria-label="按学科门类筛选">
              {collegeCategories.map((cat) => {
                const count = cat === '全部' ? colleges.length : colleges.filter((c) => c.category === cat).length
                return (
                  <button
                    key={cat}
                    type="button"
                    className="chip"
                    aria-pressed={activeCategory === cat}
                    onClick={() => setCategory(cat)}
                  >
                    {cat}
                    <span className="chip__count tnum">{count}</span>
                  </button>
                )
              })}
            </div>
            <p className="filter-bar__count tnum" role="status">
              共 {filtered.length} 个学院
            </p>
          </div>

          {filtered.length > 0 ? (
            <ul className="schools-grid">
              {filtered.map((college) => {
                const order = colleges.findIndex((c) => c.slug === college.slug) + 1
                return (
                  <li key={college.slug} className="school-card reveal">
                    <div className="school-card__head">
                      <span className="school-card__icon">
                        <Icon name={collegeIcon[college.slug] ?? 'book'} size={26} />
                      </span>
                      <span className="school-card__num tnum" aria-hidden="true">
                        {String(order).padStart(2, '0')}
                      </span>
                    </div>
                    <div className="school-card__body">
                      <p className="school-card__cat">
                        <span className="tag">{college.category}</span>
                        <span className="tnum">{college.founded} 年建院</span>
                      </p>
                      <h2 className="school-card__name">
                        <AppLink to={`/schools/${college.slug}`}>{college.name}</AppLink>
                      </h2>
                      <p className="school-card__en" lang="en">
                        {college.nameEn}
                      </p>
                      <p className="school-card__intro">{college.intro}</p>
                      <dl className="school-card__facts">
                        <div>
                          <dt>本科专业</dt>
                          <dd className="tnum">{college.majors.length} 个</dd>
                        </div>
                        <div>
                          <dt>在校学生</dt>
                          <dd className="tnum">{college.students}</dd>
                        </div>
                        <div>
                          <dt>专任教师</dt>
                          <dd className="tnum">{college.faculty}</dd>
                        </div>
                      </dl>
                      <span className="school-card__more" aria-hidden="true">
                        走进学院
                        <Icon name="arrowRight" size={15} />
                      </span>
                    </div>
                  </li>
                )
              })}
            </ul>
          ) : (
            <div className="empty-state">
              <Icon name="info" size={36} />
              <strong>该门类下暂无学院</strong>
              <p>请选择其他学科门类查看。</p>
            </div>
          )}
        </div>
      </section>
    </>
  )
}