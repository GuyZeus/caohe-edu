import type { Course, CourseSlot, Weekday } from '@/data/courses'

export const WEEKDAYS: Array<{ value: Weekday; label: string; short: string }> = [
  { value: 1, label: '周一', short: '一' },
  { value: 2, label: '周二', short: '二' },
  { value: 3, label: '周三', short: '三' },
  { value: 4, label: '周四', short: '四' },
  { value: 5, label: '周五', short: '五' },
]

export interface PeriodRow {
  start: number
  end: number
  label: string
  time: string
}

/** 课表行：每行对应两节课 */
export const PERIOD_ROWS: PeriodRow[] = [
  { start: 1, end: 2, label: '第 1–2 节', time: '08:00–09:40' },
  { start: 3, end: 4, label: '第 3–4 节', time: '10:00–11:40' },
  { start: 5, end: 6, label: '第 5–6 节', time: '14:00–15:40' },
  { start: 7, end: 8, label: '第 7–8 节', time: '16:00–17:40' },
  { start: 9, end: 10, label: '第 9–10 节', time: '19:00–20:40' },
]

function rangesOverlap(aStart: number, aEnd: number, bStart: number, bEnd: number): boolean {
  return aStart <= bEnd && bStart <= aEnd
}

export function slotsConflict(a: CourseSlot, b: CourseSlot): boolean {
  if (a.day !== b.day) return false
  if (!rangesOverlap(a.start, a.end, b.start, b.end)) return false
  return rangesOverlap(a.weekStart, a.weekEnd, b.weekStart, b.weekEnd)
}

export function coursesConflict(a: Course, b: Course): boolean {
  return a.slots.some((sa) => b.slots.some((sb) => slotsConflict(sa, sb)))
}

export function formatWeeks(slot: Pick<CourseSlot, 'weekStart' | 'weekEnd'>): string {
  return slot.weekStart === slot.weekEnd ? `第 ${slot.weekStart} 周` : `${slot.weekStart}–${slot.weekEnd} 周`
}

export function formatSlotTime(slot: CourseSlot): string {
  const day = WEEKDAYS.find((d) => d.value === slot.day)?.label ?? ''
  return `${day} 第 ${slot.start}–${slot.end} 节`
}

export function formatSlot(slot: CourseSlot): string {
  return `${formatSlotTime(slot)} · ${formatWeeks(slot)} · ${slot.location}`
}

export function courseScheduleText(course: Course): string {
  return course.slots.map((s) => `${formatSlotTime(s)}（${formatWeeks(s)}）`).join('；')
}

/** 判断某课程在指定周次是否上课 */
export function isActiveInWeek(course: Course, week: number): boolean {
  return course.slots.some((s) => week >= s.weekStart && week <= s.weekEnd)
}

export type CourseSelectStatus = 'selected' | 'full' | 'conflict' | 'credits' | 'available'

export interface CourseEvaluation {
  status: CourseSelectStatus
  /** 面向用户的说明文案 */
  note: string
  /** 冲突课程名称（status === 'conflict' 时） */
  conflictWith?: string
}

/**
 * 评估一门课程当前能否被选上：
 * 已选 → 已满 → 时间冲突 → 超出学分上限 → 可选
 */
export function evaluateCourse(
  course: Course,
  selectedCourses: Course[],
  maxCredits: number,
): CourseEvaluation {
  if (selectedCourses.some((c) => c.id === course.id)) {
    return { status: 'selected', note: '已加入本学期选课清单' }
  }
  if (course.enrolled >= course.capacity) {
    return { status: 'full', note: `名额已满（${course.enrolled}/${course.capacity}）` }
  }
  const conflict = selectedCourses.find((c) => coursesConflict(course, c))
  if (conflict) {
    const slot = course.slots.find((sa) => conflict.slots.some((sb) => slotsConflict(sa, sb)))
    return {
      status: 'conflict',
      note: `与《${conflict.name}》${slot ? `（${formatSlotTime(slot)}）` : ''}时间冲突`,
      conflictWith: conflict.name,
    }
  }
  const selectedCredits = selectedCourses.reduce((sum, c) => sum + c.credits, 0)
  if (selectedCredits + course.credits > maxCredits) {
    return {
      status: 'credits',
      note: `超出本学期选课学分上限（已选 ${formatNumber(selectedCredits)} / ${maxCredits} 学分）`,
    }
  }
  return { status: 'available', note: '符合选课条件' }
}

export function formatNumber(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(1)
}