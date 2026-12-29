import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Icon } from '@/components/ui/Icon'
import {
  MAX_TERM_CREDITS,
  courseCategories,
  courseColleges,
  courses,
  type Course,
  type CourseCategory,
} from '@/data/courses'
import { useFocusTrap } from '@/hooks/useFocusTrap'
import { useJwxt } from '@/hooks/useJwxt'
import { usePageTitle } from '@/hooks/usePageTitle'
import {
  ROUND_META,
  ROUND_ORDER,
  nextRound,
  type EnrollmentRound,
} from '@/lib/enrollment'
import { cn, formatCredits } from '@/lib/format'
import { courseScheduleText, evaluateCourse, formatNumber } from '@/lib/schedule'

type QuickFilter = 'all' | 'available' | 'selected' | 'waitlist' | 'blocked'
type SortKey = 'default' | 'credits' | 'seat'

const QUICK_FILTERS: Array<{ value: QuickFilter; label: string }> = [
  { value: 'all', label: '全部课程' },
  { value: 'available', label: '可选' },
  { value: 'selected', label: '已选' },
  { value: 'waitlist', label: '候补中' },
  { value: 'blocked', label: '不可选' },
]

const SORT_OPTIONS: Array<{ value: SortKey; label: string }> = [
  { value: 'default', label: '默认排序' },
  { value: 'credits', label: '学分从高到低' },
  { value: 'seat', label: '余量从多到少' },
]

const BLOCKED_LABEL: Record<string, string> = {
  full: '名额已满',
  conflict: '时间冲突',
  credits: '超出学分上限',
}

export default function Courses() {
  usePageTitle('选课中心 · 教务系统')
  const {
    student,
    selectedCourses,
    selectedCredits,
    selectCourse,
    dropCourse,
    waitlistedCourses,
    joinWaitlist,
    leaveWaitlist,
    round,
    setRound,
    advanceRound,
  } = useJwxt()
  const roundMeta = ROUND_META[round]

  /* 筛选条件全部存在 URL 查询参数里：刷新、分享链接、前进后退都能保持 */
  const [searchParams, setSearchParams] = useSearchParams()
  const qParam = searchParams.get('q') ?? ''
  const rawCollege = searchParams.get('college')
  const college = rawCollege && courseColleges.includes(rawCollege) ? rawCollege : '全部'
  const rawCategory = searchParams.get('cat')
  const category: '全部' | CourseCategory =
    rawCategory && courseCategories.includes(rawCategory as CourseCategory) ? (rawCategory as CourseCategory) : '全部'
  const rawQuick = searchParams.get('quick')
  const quick: QuickFilter = QUICK_FILTERS.some((item) => item.value === rawQuick) ? (rawQuick as QuickFilter) : 'all'
  const rawSort = searchParams.get('sort')
  const sort: SortKey = SORT_OPTIONS.some((option) => option.value === rawSort) ? (rawSort as SortKey) : 'default'

  /* 输入框草稿在 URL 变化时自动跟随（渲染期派生，保证输入法组合输入不被打断） */
  const [draftState, setDraftState] = useState({ source: qParam, value: qParam })
  const keyword = draftState.source === qParam ? draftState.value : qParam

  const updateParams = (mutate: (next: URLSearchParams) => void) => {
    const next = new URLSearchParams(searchParams)
    mutate(next)
    setSearchParams(next, { replace: true, preventScrollReset: true })
  }

  const setParam = (key: string, value: string, defaultValue: string) => {
    updateParams((next) => {
      if (!value || value === defaultValue) next.delete(key)
      else next.set(key, value)
    })
  }

  const setKeyword = (value: string) => {
    setDraftState({ source: qParam, value })
    setParam('q', value, '')
  }
  const setCollege = (value: string) => setParam('college', value, '全部')
  const setCategory = (value: '全部' | CourseCategory) => setParam('cat', value, '全部')
  const setQuick = (value: QuickFilter) => setParam('quick', value, 'all')
  const setSort = (value: SortKey) => setParam('sort', value, 'default')

  const [dropTarget, setDropTarget] = useState<Course | null>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  useFocusTrap(dialogRef, dropTarget !== null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    dialog.setAttribute('closedby', 'any')
    if (dropTarget && !dialog.open) {
      if (typeof dialog.showModal === 'function') dialog.showModal()
      else dialog.setAttribute('open', '')
    } else if (!dropTarget && dialog.open) {
      dialog.close()
    }
  }, [dropTarget])

  const evaluated = useMemo(
    () => courses.map((course) => ({ course, evaluation: evaluateCourse(course, selectedCourses, MAX_TERM_CREDITS) })),
    [selectedCourses],
  )

  const waitlistedMap = useMemo(
    () => new Map(waitlistedCourses.map((item) => [item.course.id, item.rank])),
    [waitlistedCourses],
  )

  const quickCounts = useMemo(() => {
    const counts: Record<QuickFilter, number> = {
      all: evaluated.length,
      available: 0,
      selected: 0,
      waitlist: waitlistedCourses.length,
      blocked: 0,
    }
    for (const { evaluation } of evaluated) {
      if (evaluation.status === 'available') counts.available += 1
      else if (evaluation.status === 'selected') counts.selected += 1
      else counts.blocked += 1
    }
    return counts
  }, [evaluated, waitlistedCourses.length])

  const hasFilter = keyword.trim() !== '' || college !== '全部' || category !== '全部' || quick !== 'all'

  const resetFilters = () => {
    setDraftState({ source: qParam, value: '' })
    setSearchParams(new URLSearchParams(), { replace: true, preventScrollReset: true })
  }

  const filtered = useMemo(() => {
    const kw = keyword.trim().toLowerCase()
    const list = evaluated.filter(({ course, evaluation }) => {
      if (college !== '全部' && course.college !== college) return false
      if (category !== '全部' && course.category !== category) return false
      if (quick === 'available' && evaluation.status !== 'available') return false
      if (quick === 'selected' && evaluation.status !== 'selected') return false
      if (quick === 'waitlist' && !waitlistedMap.has(course.id)) return false
      if (quick === 'blocked' && !['full', 'conflict', 'credits'].includes(evaluation.status)) return false
      if (!kw) return true
      return [course.name, course.teacher, course.code, course.college, course.intro].some((text) =>
        text.toLowerCase().includes(kw),
      )
    })
    if (sort === 'credits') list.sort((a, b) => b.course.credits - a.course.credits)
    if (sort === 'seat') {
      list.sort((a, b) => b.course.capacity - b.course.enrolled - (a.course.capacity - a.course.enrolled))
    }
    return list
  }, [category, college, evaluated, keyword, quick, sort, waitlistedMap])

  const remainingCredits = Math.max(0, MAX_TERM_CREDITS - selectedCredits)

  const handleConfirmDrop = () => {
    if (!dropTarget) return
    dropCourse(dropTarget.id)
    setDropTarget(null)
  }

  return (
    <>
      <header className="jw-page-head">
        <div>
          <p className="eyebrow">Course Selection</p>
          <h1>选课中心</h1>
          <p className="jw-page-head__sub">
            2026–2027 学年第一学期 · {roundMeta.label}（{roundMeta.window}）
          </p>
        </div>
      </header>

      <section className="jw-card jw-rounds" aria-labelledby="course-rounds-title">
        <div className="jw-rounds__head">
          <div>
            <h2 className="jw-rounds__title" id="course-rounds-title">
              选课轮次 · {roundMeta.label}
            </h2>
            <p className="jw-rounds__desc">{roundMeta.description}</p>
          </div>
          <button type="button" className="btn btn--primary btn--sm" onClick={advanceRound}>
            {round === 'adjust' ? '重新模拟（回到预选阶段）' : `进入${ROUND_META[nextRound(round)].label}`}
          </button>
        </div>
        <ol className="jw-rounds__steps">
          {ROUND_ORDER.map((id: EnrollmentRound, index) => {
            const meta = ROUND_META[id]
            const current = id === round
            const passed = ROUND_ORDER.indexOf(round) > index
            return (
              <li key={id}>
                <button
                  type="button"
                  className={cn('jw-round-step', current && 'is-current', passed && 'is-passed')}
                  aria-current={current ? 'step' : undefined}
                  onClick={() => setRound(id)}
                >
                  <span className="jw-round-step__index tnum" aria-hidden="true">
                    {current ? '●' : index + 1}
                  </span>
                  <span className="jw-round-step__body">
                    <strong>{meta.label}</strong>
                    <small>{meta.window}</small>
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
      </section>

      <section className="jw-card jw-courses__bar" aria-label="本学期选课情况">
        <div className="jw-courses__summary">
          <p>
            <strong className="tnum">
              已选 {selectedCourses.length} 门 · {formatCredits(selectedCredits)} / {MAX_TERM_CREDITS} 学分
            </strong>
          </p>
          <div
            className="jw-meter jw-meter--gold"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={MAX_TERM_CREDITS}
            aria-valuenow={selectedCredits}
            aria-label="已选学分占学分上限比例"
          >
            <span style={{ inlineSize: `${Math.min(100, (selectedCredits / MAX_TERM_CREDITS) * 100)}%` }} />
          </div>
        </div>
        <p className="jw-courses__remain">
          {remainingCredits > 0 ? (
            <>
              还可选 <strong className="tnum">{formatNumber(remainingCredits)}</strong> 学分
            </>
          ) : (
            '已达本学期学分上限'
          )}
        </p>
      </section>

      <div className="jw-filters">
        <div className="field jw-filters__search">
          <label className="field__label" htmlFor="course-search">
            搜索课程
          </label>
          <input
            id="course-search"
            type="search"
            className="input"
            placeholder="课程名称、教师或课程代码"
            autoComplete="off"
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
          />
        </div>

        <div className="field">
          <label className="field__label" htmlFor="course-college">
            开课单位
          </label>
          <select
            id="course-college"
            className="input"
            value={college}
            onChange={(event) => setCollege(event.target.value)}
          >
            <option value="全部">全部开课单位</option>
            {courseColleges.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label className="field__label" htmlFor="course-category">
            课程类别
          </label>
          <select
            id="course-category"
            className="input"
            value={category}
            onChange={(event) => setCategory(event.target.value as '全部' | CourseCategory)}
          >
            <option value="全部">全部类别</option>
            {courseCategories.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label className="field__label" htmlFor="course-sort">
            排序
          </label>
          <select id="course-sort" className="input" value={sort} onChange={(event) => setSort(event.target.value as SortKey)}>
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="filter-bar">
        <div className="chip-row" role="group" aria-label="按选课状态筛选">
          {QUICK_FILTERS.map((item) => (
            <button
              key={item.value}
              type="button"
              className="chip"
              aria-pressed={quick === item.value}
              onClick={() => setQuick(item.value)}
            >
              {item.label}
              <span className="chip__count tnum">{quickCounts[item.value]}</span>
            </button>
          ))}
        </div>
        <div className="filter-bar__count" role="status" aria-live="polite">
          共 <span className="tnum">{filtered.length}</span> 门课程
          {hasFilter ? (
            <button type="button" className="jw-text-link jw-text-link--inline" onClick={resetFilters}>
              清除筛选
            </button>
          ) : null}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <Icon name="search" size={34} />
          <strong>没有符合条件的课程</strong>
          <p>换一个关键词或调整筛选条件后再试试。</p>
          <button type="button" className="btn btn--primary btn--sm" onClick={resetFilters}>
            重置筛选条件
          </button>
        </div>
      ) : (
        <ul className="jw-course-list">
          {filtered.map(({ course, evaluation }) => {
            const { status, note } = evaluation
            const isSelected = status === 'selected'
            const isInitial = student.initialSelectedCourseIds.includes(course.id)
            const isRequiredSelected = isSelected && course.category === '必修'
            const waitlistRank = waitlistedMap.get(course.id)
            const isWaitlisted = waitlistRank !== undefined
            const displayedEnrolled = Math.min(course.capacity, course.enrolled + (isSelected && !isInitial ? 1 : 0))
            const percent = Math.min(100, Math.round((displayedEnrolled / course.capacity) * 100))
            const isBlocked = (status === 'full' || status === 'conflict' || status === 'credits') && !isWaitlisted
            const actionNote = isWaitlisted
              ? `候补队列第 ${waitlistRank} 位，等待名额释放递补（演示数据）`
              : status === 'full' && !roundMeta.waitlistOpen
                ? '补退选阶段不开放新的候补申请'
                : note

            return (
              <li
                key={course.id}
                className={cn(
                  'jw-course',
                  isSelected && 'is-selected',
                  isBlocked && 'is-blocked',
                  isWaitlisted && 'is-waitlisted',
                )}
              >
                <div className="jw-course__main">
                  <div className="jw-course__head">
                    <span
                      className={cn(
                        'tag',
                        course.category === '必修' && 'tag--ink',
                        course.category === '限选' && 'tag--gold',
                      )}
                    >
                      {course.category}
                    </span>
                    <h2 className="jw-course__name">{course.name}</h2>
                    <span className="jw-course__code tnum">{course.code}</span>
                    {isSelected ? (
                      <span className="jw-course__state">
                        <Icon name="check" size={13} />
                        已选
                      </span>
                    ) : null}
                    {isWaitlisted ? (
                      <span className="jw-course__state jw-course__state--waitlist">
                        <Icon name="clock" size={13} />
                        候补第 {waitlistRank} 位
                      </span>
                    ) : null}
                  </div>

                  <p className="jw-course__intro">{course.intro}</p>

                  <dl className="jw-course__meta">
                    <div>
                      <dt>
                        <Icon name="user" size={14} />
                        任课教师
                      </dt>
                      <dd>{course.teacher}</dd>
                    </div>
                    <div>
                      <dt>
                        <Icon name="cap" size={14} />
                        开课单位
                      </dt>
                      <dd>{course.college}</dd>
                    </div>
                    <div className="jw-course__meta-wide">
                      <dt>
                        <Icon name="clock" size={14} />
                        上课时间
                      </dt>
                      <dd>{courseScheduleText(course)}</dd>
                    </div>
                    <div className="jw-course__meta-wide">
                      <dt>
                        <Icon name="mapPin" size={14} />
                        上课地点
                      </dt>
                      <dd>{[...new Set(course.slots.map((slot) => slot.location))].join(' / ')}</dd>
                    </div>
                  </dl>
                </div>

                <div className="jw-course__side">
                  <div className="jw-course__credits">
                    <strong className="tnum">{formatCredits(course.credits)}</strong>
                    <span>学分</span>
                    <small>{course.hours} 学时</small>
                  </div>

                  <div className="jw-course__cap">
                    <div className="jw-course__cap-text">
                      <span className="tnum">
                        已选 {displayedEnrolled} / {course.capacity}
                      </span>
                      <span className="tnum">{percent}%</span>
                    </div>
                    <div className="jw-meter" aria-hidden="true">
                      <span style={{ inlineSize: `${percent}%` }} />
                    </div>
                  </div>

                  <div className="jw-course__action">
                    {isSelected ? (
                      isRequiredSelected ? (
                        <button type="button" className="btn btn--outline btn--sm" disabled>
                          必修课程 · 不可退选
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="btn btn--danger-ghost btn--sm"
                          onClick={() => setDropTarget(course)}
                        >
                          退选
                        </button>
                      )
                    ) : status === 'available' ? (
                      <button
                        type="button"
                        className="btn btn--primary btn--sm"
                        onClick={() => selectCourse(course.id)}
                      >
                        选课
                      </button>
                    ) : status === 'full' ? (
                      isWaitlisted ? (
                        <button
                          type="button"
                          className="btn btn--outline btn--sm"
                          onClick={() => leaveWaitlist(course.id)}
                        >
                          退出候补
                        </button>
                      ) : roundMeta.waitlistOpen ? (
                        <button
                          type="button"
                          className="btn btn--primary btn--sm"
                          onClick={() => joinWaitlist(course.id)}
                        >
                          加入候补
                        </button>
                      ) : (
                        <button type="button" className="btn btn--outline btn--sm" disabled>
                          候补已关闭
                        </button>
                      )
                    ) : (
                      <button type="button" className="btn btn--outline btn--sm" disabled>
                        {BLOCKED_LABEL[status] ?? '暂不可选'}
                      </button>
                    )}
                    <p
                      className={cn(
                        'jw-course__note',
                        (isBlocked || (status === 'full' && !isWaitlisted && !roundMeta.waitlistOpen)) && 'jw-course__note--warn',
                        isSelected && 'jw-course__note--ok',
                        isWaitlisted && 'jw-course__note--waitlist',
                      )}
                    >
                      {actionNote}
                    </p>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      <dialog
        ref={dialogRef}
        className="jw-dialog"
        aria-labelledby="drop-dialog-title"
        onClose={() => setDropTarget(null)}
      >
        {dropTarget ? (
          <div className="jw-dialog__body">
            <h2 className="jw-dialog__title" id="drop-dialog-title">
              确认退选课程？
            </h2>
            <p className="jw-dialog__desc">
              确定退选《{dropTarget.name}》（{formatCredits(dropTarget.credits)} 学分）吗？退选后名额将立即释放，在选课截止前仍可重新选回。
            </p>
          </div>
        ) : null}
        <div className="jw-dialog__actions">
          <button type="button" className="btn btn--outline" autoFocus onClick={() => setDropTarget(null)}>
            再想想
          </button>
          <button type="button" className="btn btn--primary" onClick={handleConfirmDrop}>
            确认退选
          </button>
        </div>
      </dialog>
    </>
  )
}
