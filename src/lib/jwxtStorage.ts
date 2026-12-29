import { courses, MAX_TERM_CREDITS, type Course } from '@/data/courses'
import { DEFAULT_STUDENT_ID, demoStudents, getStudent } from '@/data/student'
import {
  parseRound,
  parseWaitlist,
  type EnrollmentRound,
} from '@/lib/enrollment'
import { evaluateCourse } from '@/lib/schedule'

/** localStorage 键名（带版本号，结构变更时递增并提供迁移） */
export const SESSION_KEY = 'caohe.jwxt.session.v1'
/** v1 默认学生的已选课程键；继续读写以兼容升级前的本地数据 */
export const SELECTED_KEY = 'caohe.jwxt.selected.v1'
export const ROUND_KEY = 'caohe.jwxt.round.v1'

/** 按学号隔离的已选课程键 */
export function selectedKeyFor(studentId: string): string {
  return `${SELECTED_KEY}.${studentId}`
}

/** 按学号隔离的候补队列键 */
export function waitlistKeyFor(studentId: string): string {
  return `caohe.jwxt.waitlist.v1.${studentId}`
}

export function readStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key)
  } catch {
    /* 隐私模式 / 禁用存储时按「无数据」处理 */
    return null
  }
}

export function writeStorage(key: string, value: string | null) {
  try {
    if (value === null) window.localStorage.removeItem(key)
    else window.localStorage.setItem(key, value)
  } catch {
    /* 配额不足或存储不可用时忽略，不影响本次会话使用 */
  }
}

/**
 * 校验登录会话：只接受已知演示学号，其余（脏数据、其他账号、旧格式）一律视为未登录。
 */
export function parseSession(raw: string | null): string | null {
  return getStudent(raw) ? raw : null
}

function initialIdsFor(studentId: string): string[] {
  return [...(getStudent(studentId)?.initialSelectedCourseIds ?? demoStudents[0].initialSelectedCourseIds)]
}

/**
 * 校验并自愈「已选课程」：
 * - 非 JSON、非数组 → 回退到该学生的初始课表
 * - 未知课程 ID、重复项、非字符串 → 丢弃
 * - 初始课程被误删 → 自动补回
 * - 追加项与已保留课程冲突、名额已满或超出学分上限 → 丢弃
 * 返回的数组始终合法（初始课程齐全，学分不超过上限）。
 */
export function parseSelectedIds(raw: string | null, studentId = DEFAULT_STUDENT_ID): string[] {
  const initialIds = initialIdsFor(studentId)
  if (raw === null) return initialIds

  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return initialIds
  }
  if (!Array.isArray(parsed)) return initialIds

  const ids: string[] = [...initialIds]
  const chosen: Course[] = initialIds
    .map((id) => courses.find((c) => c.id === id))
    .filter((c): c is Course => Boolean(c))

  for (const id of parsed) {
    if (typeof id !== 'string' || ids.includes(id)) continue
    const course = courses.find((c) => c.id === id)
    if (!course) continue
    if (evaluateCourse(course, chosen, MAX_TERM_CREDITS).status !== 'available') continue
    ids.push(id)
    chosen.push(course)
  }

  return ids
}

export function loadSession(): string | null {
  return parseSession(readStorage(SESSION_KEY))
}

export function writeSession(studentId: string | null) {
  writeStorage(SESSION_KEY, studentId)
}

export function loadSelectedIds(studentId = DEFAULT_STUDENT_ID): string[] {
  const scoped = readStorage(selectedKeyFor(studentId))
  const legacy = studentId === DEFAULT_STUDENT_ID ? readStorage(SELECTED_KEY) : null
  return parseSelectedIds(scoped ?? legacy, studentId)
}

/** 写回已选课程；默认学生同时写入 v1 键，保持旧数据与旧测试兼容 */
export function writeSelectedIds(studentId: string, selectedIds: string[]) {
  const json = JSON.stringify(selectedIds)
  writeStorage(selectedKeyFor(studentId), json)
  if (studentId === DEFAULT_STUDENT_ID) writeStorage(SELECTED_KEY, json)
}

export function loadWaitlist(studentId = DEFAULT_STUDENT_ID): string[] {
  return parseWaitlist(readStorage(waitlistKeyFor(studentId)), loadSelectedIds(studentId))
}

export function writeWaitlist(studentId: string, waitlist: string[]) {
  writeStorage(waitlistKeyFor(studentId), JSON.stringify(waitlist))
}

export function loadRound(): EnrollmentRound {
  return parseRound(readStorage(ROUND_KEY))
}

export function writeRound(round: EnrollmentRound) {
  writeStorage(ROUND_KEY, round)
}