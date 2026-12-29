import type { Course } from '@/data/courses'
import type { GradeRecord } from '@/data/grades'
import type { PlanCourseItem, PlanModule } from '@/data/student'

export type PlanCourseStatus = 'passed' | 'learning' | 'todo'

export const PLAN_STATUS_LABEL: Record<PlanCourseStatus, string> = {
  passed: '已修',
  learning: '在修',
  todo: '未修',
}

export interface PlanCourseView extends PlanCourseItem {
  status: PlanCourseStatus
}

/** 判断培养方案课程的学习状态：有合格成绩为已修，本学期已选为在修，其余为未修 */
export function planCourseStatus(
  course: PlanCourseItem,
  grades: readonly GradeRecord[],
  selectedCourses: readonly Course[],
): PlanCourseStatus {
  if (grades.some((record) => record.course === course.name && record.score >= 60)) return 'passed'
  if (selectedCourses.some((item) => item.name === course.name)) return 'learning'
  return 'todo'
}

export function buildPlanCourseViews(
  module: PlanModule,
  grades: readonly GradeRecord[],
  selectedCourses: readonly Course[],
): PlanCourseView[] {
  return module.courses.map((course) => ({
    ...course,
    status: planCourseStatus(course, grades, selectedCourses),
  }))
}

/** 模块剩余学分缺口 = 要求 - 已修 - 在修（保留一位小数，避免浮点误差出现负数） */
export function planModuleGap(module: PlanModule): number {
  const gap = module.required - module.earned - module.inProgress
  return Math.max(0, Math.round(gap * 10) / 10)
}

/** 模块完成进度百分比（0–100，取整） */
export function planModulePercent(module: PlanModule): number {
  if (module.required <= 0) return 100
  const done = module.earned + module.inProgress
  return Math.max(0, Math.min(100, Math.round((done / module.required) * 100)))
}