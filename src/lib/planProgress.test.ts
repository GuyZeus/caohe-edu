import type { Course } from '@/data/courses'
import type { GradeRecord } from '@/data/grades'
import type { PlanModule } from '@/data/student'
import { describe, expect, it } from 'vitest'
import {
  PLAN_STATUS_LABEL,
  buildPlanCourseViews,
  planCourseStatus,
  planModuleGap,
  planModulePercent,
} from './planProgress'

const grades: GradeRecord[] = [
  { termId: 't1', course: '课程 A', category: '必修', credit: 2, score: 88 },
  { termId: 't1', course: '课程 B', category: '必修', credit: 2, score: 55 },
  { termId: 't1', course: '课程 C', category: '必修', credit: 2, score: 60 },
]

const selected = [{ id: 'c1', name: '课程 B' }, { id: 'c2', name: '课程 D' }] as Course[]

const baseModule: PlanModule = {
  name: '专业核心课程',
  required: 10,
  earned: 4,
  inProgress: 2,
  courses: [
    { name: '课程 A', credits: 2 },
    { name: '课程 B', credits: 2 },
    { name: '课程 C', credits: 2 },
    { name: '课程 D', credits: 2 },
    { name: '课程 E', credits: 2 },
  ],
}

describe('planProgress', () => {
  it('课程状态：合格成绩为已修，不及格但本学期在选为在修，其余未修', () => {
    expect(planCourseStatus({ name: '课程 A', credits: 2 }, grades, selected)).toBe('passed')
    expect(planCourseStatus({ name: '课程 B', credits: 2 }, grades, selected)).toBe('learning')
    expect(planCourseStatus({ name: '课程 C', credits: 2 }, grades, selected)).toBe('passed')
    expect(planCourseStatus({ name: '课程 E', credits: 2 }, grades, selected)).toBe('todo')
    expect(PLAN_STATUS_LABEL).toEqual({ passed: '已修', learning: '在修', todo: '未修' })
  })

  it('buildPlanCourseViews 保留课程学分并附加状态', () => {
    const views = buildPlanCourseViews(baseModule, grades, selected)
    expect(views.map((item) => item.status)).toEqual(['passed', 'learning', 'passed', 'learning', 'todo'])
    expect(views[0]).toEqual({ name: '课程 A', credits: 2, status: 'passed' })
  })

  it('planModuleGap 计算剩余学分并避免浮点误差与负数', () => {
    expect(planModuleGap(baseModule)).toBe(4)
    expect(planModuleGap({ ...baseModule, required: 5, earned: 1.2, inProgress: 1.1 })).toBe(2.7)
    expect(planModuleGap({ ...baseModule, required: 4, earned: 3, inProgress: 2 })).toBe(0)
  })

  it('planModulePercent 计算并限制在 0–100', () => {
    expect(planModulePercent(baseModule)).toBe(60)
    expect(planModulePercent({ ...baseModule, required: 0 })).toBe(100)
    expect(planModulePercent({ ...baseModule, required: 4, earned: 3, inProgress: 2 })).toBe(100)
    expect(planModulePercent({ ...baseModule, earned: 0, inProgress: 0 })).toBe(0)
  })
})