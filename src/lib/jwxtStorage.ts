import { courses, initialSelectedCourseIds, MAX_TERM_CREDITS, type Course } from '@/data/courses'
import { demoStudent } from '@/data/student'
import { evaluateCourse } from '@/lib/schedule'

/** localStorage 键名（带版本号，结构变更时递增并提供迁移） */
export const SESSION_KEY = 'caohe.jwxt.session.v1'
export const SELECTED_KEY = 'caohe.jwxt.selected.v1'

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
 * 校验登录会话：只接受当前演示学号，其余（脏数据、其他账号、旧格式）一律视为未登录。
 */
export function parseSession(raw: string | null): string | null {
  return raw === demoStudent.id ? raw : null
}

/**
 * 校验并自愈「已选课程」：
 * - 非 JSON、非数组 → 回退到初始课表
 * - 未知课程 ID、重复项、非字符串 → 丢弃
 * - 必修课被误删 → 自动补回
 * - 追加项与已保留课程冲突、名额已满或超出学分上限 → 丢弃
 * 返回的数组始终合法（初始必修课齐全，学分不超过上限）。
 */
export function parseSelectedIds(raw: string | null): string[] {
  if (raw === null) return [...initialSelectedCourseIds]

  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return [...initialSelectedCourseIds]
  }
  if (!Array.isArray(parsed)) return [...initialSelectedCourseIds]

  const ids: string[] = [...initialSelectedCourseIds]
  const chosen: Course[] = initialSelectedCourseIds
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

export function loadSelectedIds(): string[] {
  return parseSelectedIds(readStorage(SELECTED_KEY))
}
