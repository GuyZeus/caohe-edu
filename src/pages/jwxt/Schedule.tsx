import { useMemo, useState } from 'react'
import { AppLink } from '@/components/ui/AppLink'
import { Icon } from '@/components/ui/Icon'
import { courses, type Course, type CourseSlot } from '@/data/courses'
import { demoStudent } from '@/data/student'
import { useJwxt } from '@/hooks/useJwxt'
import { usePageTitle } from '@/hooks/usePageTitle'
import { cn, formatCredits } from '@/lib/format'
import { PERIOD_ROWS, WEEKDAYS, formatSlotTime, formatWeeks } from '@/lib/schedule'
import { downloadScheduleIcs } from '@/lib/scheduleExport'

type WeekFilter = 'all' | 'first' | 'second'

const WEEK_FILTERS: Array<{ value: WeekFilter; label: string; start: number; end: number }> = [
  { value: 'all', label: '全部周次', start: 1, end: 16 },
  { value: 'first', label: '1–8 周', start: 1, end: 8 },
  { value: 'second', label: '9–16 周', start: 9, end: 16 },
]

/** 按课程在数据表中的位置分配固定颜色，保证每次进入课表配色一致 */
function colorIndexOf(courseId: string): number {
  const index = courses.findIndex((course) => course.id === courseId)
  return (index < 0 ? 0 : index) % 6
}

interface PlacedSlot {
  course: Course
  slot: CourseSlot
}

export default function Schedule() {
  usePageTitle('我的课表 · 教务系统')
  const { selectedCourses, selectedCredits } = useJwxt()
  const [weekFilter, setWeekFilter] = useState<WeekFilter>('all')

  const range = WEEK_FILTERS.find((item) => item.value === weekFilter) ?? WEEK_FILTERS[0]

  const placed = useMemo(() => {
    const map = new Map<string, PlacedSlot[]>()
    let total = 0
    for (const course of selectedCourses) {
      for (const slot of course.slots) {
        if (slot.weekStart > range.end || slot.weekEnd < range.start) continue
        const rowIndex = PERIOD_ROWS.findIndex((row) => slot.start <= row.end && slot.end >= row.start)
        if (rowIndex === -1) continue
        const key = `${slot.day}-${rowIndex}`
        const list = map.get(key) ?? []
        list.push({ course, slot })
        map.set(key, list)
        total += 1
      }
    }
    return { map, total }
  }, [range.end, range.start, selectedCourses])

  return (
    <>
      <header className="jw-page-head">
        <div>
          <p className="eyebrow">Schedule</p>
          <h1>我的课表</h1>
          <p className="jw-page-head__sub">
            2026–2027 学年第一学期 · 已选 {selectedCourses.length} 门课程 / {formatCredits(selectedCredits)} 学分
          </p>
        </div>
        <div className="jw-page-head__aside">
          <div className="jw-schedule__tools" role="group" aria-label="课表导出与打印">
            <button type="button" className="btn btn--outline btn--sm" onClick={() => downloadScheduleIcs(selectedCourses)}>
              <Icon name="download" size={16} />
              导出 .ics
            </button>
            <button type="button" className="btn btn--outline btn--sm" onClick={() => window.print()}>
              <Icon name="printer" size={16} />
              打印课表
            </button>
            <AppLink to="/jwxt/exams" className="btn btn--outline btn--sm">
              <Icon name="fileText" size={16} />
              考试安排
            </AppLink>
          </div>
          <div className="chip-row" role="group" aria-label="按周次筛选课表">
            {WEEK_FILTERS.map((item) => (
              <button
                key={item.value}
                type="button"
                className="chip"
                aria-pressed={weekFilter === item.value}
                onClick={() => setWeekFilter(item.value)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <section className="jw-card" aria-label="周课表">
        <div className="jw-card__body">
          <div className="jw-print-head print-only">
            <strong>漕河大学 · 2026–2027 学年第一学期课表</strong>
            <span>
              {demoStudent.name}（{demoStudent.id}）· {demoStudent.major} · {range.label}
            </span>
          </div>
          {placed.total === 0 ? (
            <div className="empty-state">
              <Icon name="calendar" size={34} />
              <strong>该周次范围内没有课程</strong>
              <p>切换到「全部周次」查看完整课表，或前往选课中心补充课程。</p>
            </div>
          ) : (
            <div className="jw-schedule__scroll">
              <div className="jw-schedule__frame">
                <table className="jw-schedule__table">
                  <caption className="visually-hidden">
                    2026–2027 学年第一学期课表（{range.label}），列为周一至周五，行为第 1–10 节
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col" className="jw-schedule__corner">
                        节次
                      </th>
                      {WEEKDAYS.map((day) => (
                        <th key={day.value} scope="col" className="jw-schedule__day">
                          {day.label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {PERIOD_ROWS.map((row, rowIndex) => (
                      <tr key={row.label}>
                        <th scope="row" className="jw-schedule__time">
                          <strong>{row.label}</strong>
                          <span>{row.time}</span>
                        </th>
                        {WEEKDAYS.map((day) => {
                          const items = placed.map.get(`${day.value}-${rowIndex}`) ?? []
                          return (
                            <td key={day.value} className="jw-schedule__cell">
                              {items.map(({ course, slot }) => (
                                <div
                                  key={`${course.id}-${slot.start}`}
                                  className={cn('jw-schedule__block', `jw-schedule__block--c${colorIndexOf(course.id)}`)}
                                >
                                  <strong>{course.name}</strong>
                                  <span>{slot.location}</span>
                                  <span>
                                    {slot.weekStart === 1 && slot.weekEnd === 16 ? '1–16 周' : formatWeeks(slot)} ·{' '}
                                    {course.teacher.split(' ')[0]}
                                  </span>
                                </div>
                              ))}
                            </td>
                          )
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="jw-schedule__legend" aria-labelledby="schedule-legend-title">
        <div className="jw-section-head">
          <h2 className="jw-section-head__title" id="schedule-legend-title">
            已选课程一览
          </h2>
          <p className="jw-section-head__hint">共 {selectedCourses.length} 门 · {formatCredits(selectedCredits)} 学分</p>
        </div>
        <ul className="jw-legend">
          {selectedCourses.map((course) => (
            <li key={course.id}>
              <span
                className={cn('jw-legend__dot', `jw-schedule__block--c${colorIndexOf(course.id)}`)}
                aria-hidden="true"
              />
              <div>
                <strong>{course.name}</strong>
                <span>
                  {course.category} · {formatCredits(course.credits)} 学分 · {course.teacher}
                </span>
                <span>
                  {course.slots.map((slot) => `${formatSlotTime(slot)} ${slot.location}`).join('；')}
                </span>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}