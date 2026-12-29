import { createContext } from 'react'
import type { Course } from '@/data/courses'

export type NoticeKind = 'success' | 'error' | 'info'

export interface ToastNotice {
  id: number
  kind: NoticeKind
  text: string
}

export interface JwxtContextValue {
  /** 当前登录学号；未登录为 null */
  studentId: string | null
  isAuthenticated: boolean
  selectedCourseIds: string[]
  selectedCourses: Course[]
  /** 本学期已选学分 */
  selectedCredits: number
  notice: ToastNotice | null
  login: (studentId: string, password: string) => { ok: boolean; message?: string }
  logout: () => void
  selectCourse: (courseId: string) => { ok: boolean; message: string }
  dropCourse: (courseId: string) => { ok: boolean; message: string }
  dismissNotice: () => void
}

export const JwxtContext = createContext<JwxtContextValue | null>(null)