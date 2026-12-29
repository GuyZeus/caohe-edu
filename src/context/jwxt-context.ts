import { createContext } from 'react'
import type { Course } from '@/data/courses'
import type { DemoStudent } from '@/data/student'
import type { EnrollmentRound } from '@/lib/enrollment'

export type NoticeKind = 'success' | 'error' | 'info'

export interface ToastNotice {
  id: number
  kind: NoticeKind
  text: string
}

export interface WaitlistedCourse {
  course: Course
  /** 候补顺位（从 1 开始） */
  rank: number
}

export interface JwxtContextValue {
  /** 当前登录学号；未登录为 null */
  studentId: string | null
  /** 当前登录学生；未登录时为默认演示学生 */
  student: DemoStudent
  isAuthenticated: boolean
  selectedCourseIds: string[]
  selectedCourses: Course[]
  /** 本学期已选学分 */
  selectedCredits: number
  waitlistedCourses: WaitlistedCourse[]
  round: EnrollmentRound
  notice: ToastNotice | null
  login: (studentId: string, password: string) => { ok: boolean; message?: string }
  logout: () => void
  selectCourse: (courseId: string) => { ok: boolean; message: string }
  dropCourse: (courseId: string) => { ok: boolean; message: string }
  joinWaitlist: (courseId: string) => { ok: boolean; message: string }
  leaveWaitlist: (courseId: string) => { ok: boolean; message: string }
  setRound: (round: EnrollmentRound) => void
  advanceRound: () => void
  dismissNotice: () => void
}

export const JwxtContext = createContext<JwxtContextValue | null>(null)