import { courses, type Course } from '@/data/courses'

export type EnrollmentRound = 'pre' | 'main' | 'adjust'

export interface EnrollmentRoundMeta {
  id: EnrollmentRound
  label: string
  window: string
  description: string
  waitlistOpen: boolean
}

export const ROUND_ORDER: EnrollmentRound[] = ['pre', 'main', 'adjust']

export const ROUND_META: Record<EnrollmentRound, EnrollmentRoundMeta> = {
  pre: {
    id: 'pre',
    label: '预选阶段',
    window: '截止 2027 年 1 月 8 日',
    description: '可选可退；名额已满的课程可加入候补队列，按顺位等待递补。',
    waitlistOpen: true,
  },
  main: {
    id: 'main',
    label: '正选阶段',
    window: '2027 年 1 月 9 日 – 1 月 12 日',
    description: '可选可退；满员课程仍可候补，退选释放的空额将优先递补候补学生。',
    waitlistOpen: true,
  },
  adjust: {
    id: 'adjust',
    label: '补退选阶段',
    window: '截止 2027 年 1 月 15 日',
    description: '办理补选与退选；满员课程不再开放新的候补申请，已有候补顺位继续保留。',
    waitlistOpen: false,
  },
}

export function parseRound(raw: string | null): EnrollmentRound {
  return raw === 'main' || raw === 'adjust' ? raw : 'pre'
}

export function nextRound(round: EnrollmentRound): EnrollmentRound {
  const index = ROUND_ORDER.indexOf(round)
  return ROUND_ORDER[(index + 1) % ROUND_ORDER.length]
}

/** 满员课程候补队列中排在当前学生前面的固定人数（演示数据，按课程序号确定性生成） */
export function waitlistAhead(course: Course): number {
  const index = courses.findIndex((item) => item.id === course.id)
  if (index < 0) return 0
  return 1 + (index % 3)
}

/** 加入候补后的展示顺位（从 1 开始） */
export function waitlistRank(course: Course): number {
  return waitlistAhead(course) + 1
}

/** 校验候补队列：只保留存在、未选且仍为满员的课程，去重并丢弃脏数据 */
export function parseWaitlist(raw: string | null, selectedIds: readonly string[]): string[] {
  if (raw === null) return []
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return []
  }
  if (!Array.isArray(parsed)) return []
  const result: string[] = []
  for (const id of parsed) {
    if (typeof id !== 'string' || result.includes(id) || selectedIds.includes(id)) continue
    const course = courses.find((item) => item.id === id)
    if (!course || course.enrolled < course.capacity) continue
    result.push(id)
  }
  return result
}