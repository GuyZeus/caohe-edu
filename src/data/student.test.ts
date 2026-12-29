import { describe, expect, it } from 'vitest'
import { colleges } from './colleges'
import { getCollegeExtra } from './collegeExtras'
import { courses, MAX_TERM_CREDITS } from './courses'
import { gradeRecords, getGradeRecords } from './grades'
import { DEFAULT_STUDENT_ID, demoStudent, demoStudents, getStudent } from './student'
import { evaluateCourse } from '@/lib/schedule'

describe('多演示账号数据', () => {
  it('提供三个学号唯一的演示账号，默认账号保留原导出', () => {
    expect(demoStudents).toHaveLength(3)
    expect(new Set(demoStudents.map((student) => student.id)).size).toBe(3)
    expect(demoStudent).toBe(demoStudents[0])
    expect(demoStudent.id).toBe(DEFAULT_STUDENT_ID)
    for (const student of demoStudents) {
      expect(student.password).toBe('caohe1952')
      expect(getStudent(student.id)).toBe(student)
    }
    expect(getStudent('2024000000')).toBeUndefined()
    expect(getStudent(null)).toBeUndefined()
  })

  it('每个账号的初始课表由真实课程组成，且不超过学分上限、无时间冲突', () => {
    for (const student of demoStudents) {
      const chosen = student.initialSelectedCourseIds.map((id) => {
        const course = courses.find((item) => item.id === id)
        expect(course, `${student.name} 的课程 ${id} 应存在`).toBeDefined()
        return course!
      })
      expect(new Set(student.initialSelectedCourseIds).size).toBe(chosen.length)
      expect(chosen.reduce((sum, course) => sum + course.credits, 0)).toBeLessThanOrEqual(MAX_TERM_CREDITS)
      expect(new Set(chosen.map((course) => course.id)).size).toBe(chosen.length)

      const accepted: typeof chosen = []
      for (const course of chosen) {
        expect(evaluateCourse(course, accepted, MAX_TERM_CREDITS).status, `${student.name} 选入 ${course.name}`).toBe(
          'available',
        )
        accepted.push(course)
      }
    }
  })

  it('每个账号的培养方案模块合计等于毕业要求学分，且包含课程清单', () => {
    for (const student of demoStudents) {
      const requiredSum = student.planModules.reduce((sum, module) => sum + module.required, 0)
      expect(requiredSum).toBe(student.planTotalCredits)
      for (const module of student.planModules) {
        expect(module.courses.length).toBeGreaterThan(0)
        expect(module.courses.every((course) => course.name.length > 0 && course.credits > 0)).toBe(true)
      }
    }
  })
})

describe('按学号读取成绩', () => {
  it('默认学号返回原成绩数组，其他学号返回各自历史成绩，未知学号回退默认', () => {
    expect(getGradeRecords(DEFAULT_STUDENT_ID)).toBe(gradeRecords)
    expect(getGradeRecords('2025010201').length).toBeGreaterThan(0)
    expect(getGradeRecords('2025010201').some((record) => record.termId.startsWith('2025-2026'))).toBe(true)
    expect(getGradeRecords('2024010301').length).toBeGreaterThan(0)
    expect(getGradeRecords('unknown')).toBe(gradeRecords)
    expect(getGradeRecords(null)).toBe(gradeRecords)
  })
})

describe('学院扩展数据', () => {
  it('每个学院都有就业方向、师资与科研平台，未知学院返回空结构', () => {
    for (const college of colleges) {
      const extra = getCollegeExtra(college.slug)
      expect(extra.careers.length).toBeGreaterThan(0)
      expect(extra.facultyMembers).toHaveLength(3)
      expect(extra.research).toHaveLength(2)
    }
    expect(getCollegeExtra('unknown')).toEqual({ careers: [], facultyMembers: [], research: [] })
  })
})