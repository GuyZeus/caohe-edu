import { useMemo } from 'react'
import { AppLink } from '@/components/ui/AppLink'
import { Icon } from '@/components/ui/Icon'
import { EXAM_WEEK, buildExamSchedule, examDateParts, type ScheduledExam } from '@/data/exams'
import { useJwxt } from '@/hooks/useJwxt'
import { usePageTitle } from '@/hooks/usePageTitle'
import { formatCredits } from '@/lib/format'

interface ExamDayGroup {
  date: string
  items: ScheduledExam[]
}

function groupByDate(schedule: ScheduledExam[]): ExamDayGroup[] {
  const groups: ExamDayGroup[] = []
  for (const item of schedule) {
    const last = groups[groups.length - 1]
    if (last && last.date === item.exam.date) last.items.push(item)
    else groups.push({ date: item.exam.date, items: [item] })
  }
  return groups
}

export default function Exams() {
  usePageTitle('考试安排 · 教务系统')
  const { selectedCourses } = useJwxt()
  const schedule = useMemo(() => buildExamSchedule(selectedCourses), [selectedCourses])
  const groups = useMemo(() => groupByDate(schedule), [schedule])
  const first = schedule[0]
  const last = schedule[schedule.length - 1]
  const firstParts = first ? examDateParts(first.exam.date) : null
  const lastParts = last ? examDateParts(last.exam.date) : null

  return (
    <>
      <header className="jw-page-head">
        <div>
          <p className="eyebrow">Exams</p>
          <h1>考试安排</h1>
          <p className="jw-page-head__sub">
            2026–2027 学年第一学期 · 考试周 {EXAM_WEEK.label} · 共 {schedule.length} 场考试
          </p>
        </div>
        <AppLink to="/jwxt/schedule" className="btn btn--outline">
          <Icon name="calendar" size={16} />
          对照我的课表
        </AppLink>
      </header>

      <div className="jw-exam-notice" role="note">
        <Icon name="info" size={18} />
        <p>
          请携带学生证与准考证提前 15 分钟入场，按座位号就座；考试安排随选课结果同步更新。考场规则详见
          <AppLink to={`/news/${EXAM_WEEK.noticeId}`} className="jw-text-link jw-text-link--inline">
            《关于 2026–2027 学年第一学期期末考试安排的通知》
            <Icon name="arrowRight" size={13} />
          </AppLink>
        </p>
      </div>

      {schedule.length === 0 ? (
        <div className="empty-state">
          <Icon name="fileText" size={36} />
          <strong>暂无考试安排</strong>
          <p>当前没有已选课程，选课成功后考试安排会显示在这里。</p>
          <AppLink to="/jwxt/courses" className="btn btn--primary">
            前往选课中心
          </AppLink>
        </div>
      ) : (
        <>
          <section className="jw-stats jw-stats--three" aria-label="考试概览">
            <article className="jw-card jw-stat">
              <p className="jw-stat__label">
                <Icon name="fileText" size={14} />
                考试课程
              </p>
              <p className="jw-stat__value">
                {schedule.length}
                <small>场</small>
              </p>
              <p className="jw-stat__foot">已选 {selectedCourses.length} 门课程 · {formatCredits(selectedCourses.reduce((sum, course) => sum + course.credits, 0))} 学分</p>
            </article>
            <article className="jw-card jw-stat">
              <p className="jw-stat__label">
                <Icon name="calendar" size={14} />
                首场考试
              </p>
              <p className="jw-stat__value jw-stat__value--date">
                {firstParts?.label}
                <small>{firstParts?.weekday}</small>
              </p>
              <p className="jw-stat__foot">
                {first.exam.start}–{first.exam.end} · {first.exam.room}
              </p>
            </article>
            <article className="jw-card jw-stat">
              <p className="jw-stat__label">
                <Icon name="clock" size={14} />
                末场考试
              </p>
              <p className="jw-stat__value jw-stat__value--date">
                {lastParts?.label}
                <small>{lastParts?.weekday}</small>
              </p>
              <p className="jw-stat__foot">
                {last.exam.start}–{last.exam.end} · {last.exam.room}
              </p>
            </article>
          </section>

          <div className="jw-exam-days">
            {groups.map((group) => {
              const parts = examDateParts(group.date)
              return (
                <section key={group.date} className="jw-card jw-exam-day" aria-labelledby={`exam-day-${group.date}`}>
                  <header className="jw-exam-day__head">
                    <div>
                      <h2 id={`exam-day-${group.date}`}>{parts.label}</h2>
                      <p>
                        {parts.weekday} · {group.items.length} 场考试
                      </p>
                    </div>
                    <span className="tag tag--gold">{group.items[0].exam.start} 开考</span>
                  </header>
                  <ul className="jw-exam-list">
                    {group.items.map(({ course, exam }) => (
                      <li key={course.id} className="jw-exam-item">
                        <div className="jw-exam-item__time">
                          <strong>{exam.start}</strong>
                          <span>至 {exam.end}</span>
                        </div>
                        <div className="jw-exam-item__main">
                          <h3>{course.name}</h3>
                          <p>
                            {course.code} · {course.teacher} · {course.category}
                          </p>
                        </div>
                        <dl className="jw-exam-item__meta">
                          <div>
                            <dt>
                              <Icon name="mapPin" size={14} />
                              考场
                            </dt>
                            <dd>{exam.room}</dd>
                          </div>
                          <div>
                            <dt>
                              <Icon name="user" size={14} />
                              座位号
                            </dt>
                            <dd className="tnum">{exam.seat}</dd>
                          </div>
                        </dl>
                      </li>
                    ))}
                  </ul>
                </section>
              )
            })}
          </div>
        </>
      )}
    </>
  )
}