import { useMemo } from 'react'
import { AppLink } from '@/components/ui/AppLink'
import { Icon, type IconName } from '@/components/ui/Icon'
import { MAX_TERM_CREDITS, currentTerm } from '@/data/courses'
import { getGradeRecords } from '@/data/grades'
import { newsSorted } from '@/data/news'
import { useJwxt } from '@/hooks/useJwxt'
import { usePageTitle } from '@/hooks/usePageTitle'
import { formatCredits, formatMonthDay, getGreeting } from '@/lib/format'
import { formatGpa, summarizeGrades } from '@/lib/gpa'
import { WEEKDAYS, formatNumber } from '@/lib/schedule'

interface TodoItem {
  icon: IconName
  title: string
  meta: string
  to: string
}

const TODOS: TodoItem[] = [
  {
    icon: 'book',
    title: '选课进行中',
    meta: '查看当前选课轮次、候补队列与退补选时间',
    to: '/jwxt/courses',
  },
  {
    icon: 'fileText',
    title: '期末考试安排已公布',
    meta: '考试周：2027 年 1 月 4 日 – 1 月 15 日 · 查看考场与座位号',
    to: '/jwxt/exams',
  },
  {
    icon: 'award',
    title: '2026 年度学生评教进行中',
    meta: '截止 2027 年 1 月 10 日 · 请完成本学期课程评价',
    to: '/news/student-evaluation-2026',
  },
]

export default function Overview() {
  usePageTitle('学业概览 · 教务系统')
  const { selectedCourses, selectedCredits, student } = useJwxt()

  const records = useMemo(() => getGradeRecords(student.id), [student.id])
  const summary = useMemo(() => summarizeGrades(records), [records])
  const planEarned = student.planModules.reduce((sum, m) => sum + m.earned, 0)
  const planInProgress = student.planModules.reduce((sum, m) => sum + m.inProgress, 0)
  const planPercent = Math.round(((planEarned + planInProgress) / student.planTotalCredits) * 100)
  const [rankPlace = 0, rankTotal = 0] = student.rank.split('/').map((part) => Number(part.trim()))
  const rankPercent = rankTotal > 0 ? ((rankPlace / rankTotal) * 100).toFixed(1) : '—'
  const notices = useMemo(() => newsSorted.filter((item) => item.category === '通知公告').slice(0, 4), [])

  const weekColumns = WEEKDAYS.map((weekday) => ({
    ...weekday,
    items: selectedCourses
      .flatMap((course) => course.slots.filter((slot) => slot.day === weekday.value).map((slot) => ({ course, slot })))
      .sort((a, b) => a.slot.start - b.slot.start),
  }))

  return (
    <>
      <header className="jw-page-head">
        <div>
          <p className="eyebrow">Overview</p>
          <h1>
            {getGreeting()}，{student.name}同学
          </h1>
          <p className="jw-page-head__sub">
            {student.grade} · {student.college} · {student.major} · {student.className}
          </p>
        </div>
        <AppLink to="/jwxt/courses" className="btn btn--primary">
          前往选课中心
          <Icon name="arrowRight" size={16} />
        </AppLink>
      </header>

      <section className="jw-stats" aria-label="学业关键指标">
        <article className="jw-card jw-stat">
          <p className="jw-stat__label">
            <Icon name="award" size={14} />
            平均学分绩点
          </p>
          <p className="jw-stat__value">
            {formatGpa(summary.gpa)}
            <small>/ 4.0</small>
          </p>
          <p className="jw-stat__foot">加权平均分 {summary.weightedAvg.toFixed(1)} · 累计 {formatCredits(summary.credits)} 学分</p>
        </article>

        <article className="jw-card jw-stat">
          <p className="jw-stat__label">
            <Icon name="book" size={14} />
            已修学分
          </p>
          <p className="jw-stat__value">
            {formatCredits(planEarned)}
            <small>/ {student.planTotalCredits} 学分</small>
          </p>
          <div
            className="jw-meter"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={student.planTotalCredits}
            aria-valuenow={planEarned}
            aria-label="已修学分占毕业要求比例"
          >
            <span style={{ inlineSize: `${(planEarned / student.planTotalCredits) * 100}%` }} />
          </div>
          <p className="jw-stat__foot">含本学期在修 {formatCredits(planInProgress)} 学分</p>
        </article>

        <article className="jw-card jw-stat">
          <p className="jw-stat__label">
            <Icon name="calendar" size={14} />
            本学期已选学分
          </p>
          <p className="jw-stat__value">
            {formatCredits(selectedCredits)}
            <small>/ {MAX_TERM_CREDITS} 学分</small>
          </p>
          <div
            className="jw-meter jw-meter--gold"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={MAX_TERM_CREDITS}
            aria-valuenow={selectedCredits}
            aria-label="本学期已选学分占上限比例"
          >
            <span style={{ inlineSize: `${Math.min(100, (selectedCredits / MAX_TERM_CREDITS) * 100)}%` }} />
          </div>
          <p className="jw-stat__foot">
            {selectedCourses.length} 门课程 · {currentTerm.shortLabel}
          </p>
        </article>

        <article className="jw-card jw-stat">
          <p className="jw-stat__label">
            <Icon name="users" size={14} />
            专业排名
          </p>
          <p className="jw-stat__value">
            {rankPlace}
            <small>/ {rankTotal} 人</small>
          </p>
          <p className="jw-stat__foot">前 {rankPercent}% · 同年级同专业</p>
        </article>
      </section>

      <div className="jw-overview__grid">
        <section className="jw-card" aria-labelledby="overview-week-title">
          <div className="jw-card__head">
            <h2 className="jw-card__title" id="overview-week-title">
              <Icon name="calendar" size={18} />
              本学期课表
            </h2>
            <AppLink to="/jwxt/schedule" className="jw-text-link">
              查看完整课表
              <Icon name="arrowRight" size={14} />
            </AppLink>
          </div>
          <div className="jw-card__body">
            <div className="jw-week-scroll" role="region" aria-label="本周课表（可横向滚动）" tabIndex={0}>
              <div className="jw-week">
                {weekColumns.map((day) => (
                  <div className="jw-week__day" key={day.value}>
                    <p className="jw-week__label">{day.label}</p>
                    <div className="jw-week__list">
                      {day.items.length === 0 ? (
                        <p className="jw-week__empty">无课</p>
                      ) : (
                        day.items.map(({ course, slot }) => (
                          <div className="jw-week__item" key={`${course.id}-${slot.start}`}>
                            <strong>{course.name}</strong>
                            <span>
                              第 {slot.start}–{slot.end} 节 · {slot.location}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <div className="jw-overview__side">
          <section className="jw-card" aria-labelledby="overview-todo-title">
            <div className="jw-card__head">
              <h2 className="jw-card__title" id="overview-todo-title">
                <Icon name="sparkle" size={18} />
                待办与提醒
              </h2>
            </div>
            <div className="jw-card__body">
              <ul className="jw-todo">
                {TODOS.map((todo) => (
                  <li key={todo.title}>
                    <span className="jw-todo__icon" aria-hidden="true">
                      <Icon name={todo.icon} size={17} />
                    </span>
                    <div>
                      <strong>
                        <AppLink to={todo.to}>{todo.title}</AppLink>
                      </strong>
                      <p>{todo.meta}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className="jw-card" aria-labelledby="overview-notice-title">
            <div className="jw-card__head">
              <h2 className="jw-card__title" id="overview-notice-title">
                <Icon name="fileText" size={18} />
                通知公告
              </h2>
              <AppLink to="/news?cat=通知公告" className="jw-text-link">
                全部
                <Icon name="arrowRight" size={14} />
              </AppLink>
            </div>
            <div className="jw-card__body">
              <ul className="jw-notice-list">
                {notices.map((item) => (
                  <li key={item.id}>
                    <AppLink to={`/news/${item.id}`}>
                      <span>{item.title}</span>
                      <time dateTime={item.date}>{formatMonthDay(item.date)}</time>
                    </AppLink>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </div>
      </div>

      <p className="jw-disclaimer">
        <Icon name="info" size={14} />
        已修 {formatNumber(planEarned)} 学分，占毕业要求（{student.planTotalCredits} 学分）约 {planPercent}%。以上数据为演示内容。
      </p>
    </>
  )
}