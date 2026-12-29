import type { Course, CourseSlot } from '@/data/courses'
import { describe, expect, it } from 'vitest'
import {
  WEEKDAYS,
  courseScheduleText,
  coursesConflict,
  evaluateCourse,
  formatNumber,
  formatSlot,
  formatSlotTime,
  formatWeeks,
  isActiveInWeek,
  slotsConflict,
} from './schedule'

function slot(patch: Partial<CourseSlot> = {}): CourseSlot {
  return { day: 1, start: 1, end: 2, weekStart: 1, weekEnd: 16, location: '明德楼 A301', ...patch }
}

function course(id: string, slots: CourseSlot[], patch: Partial<Course> = {}): Course {
  return {
    id,
    code: id.toUpperCase(),
    name: `课程 ${id}`,
    teacher: '测试教师',
    college: '测试学院',
    category: '限选',
    credits: 2,
    hours: 32,
    capacity: 40,
    enrolled: 10,
    slots,
    intro: '',
    ...patch,
  }
}

describe('slotsConflict / coursesConflict', () => {
  it('同一天、时间与周次重叠才算冲突', () => {
    expect(slotsConflict(slot(), slot({ start: 2, end: 3 }))).toBe(true)
    expect(slotsConflict(slot(), slot({ start: 3, end: 4 }))).toBe(false)
    expect(slotsConflict(slot(), slot({ day: 2 }))).toBe(false)
    expect(slotsConflict(slot({ weekStart: 1, weekEnd: 8 }), slot({ weekStart: 9, weekEnd: 16 }))).toBe(false)
    expect(slotsConflict(slot({ weekStart: 1, weekEnd: 8 }), slot({ weekStart: 8, weekEnd: 16 }))).toBe(true)
  })

  it('首尾相接的节次视为重叠', () => {
    expect(slotsConflict(slot({ start: 1, end: 2 }), slot({ start: 2, end: 3 }))).toBe(true)
  })

  it('任意两个上课时段冲突则课程冲突', () => {
    const a = course('a', [slot(), slot({ day: 3, start: 3, end: 4 })])
    const b = course('b', [slot({ day: 2 }), slot({ day: 3, start: 4, end: 5, weekStart: 4, weekEnd: 12 })])
    const c = course('c', [slot({ day: 2 }), slot({ day: 3, start: 5, end: 6 })])
    expect(coursesConflict(a, b)).toBe(true)
    expect(coursesConflict(a, c)).toBe(false)
  })
})

describe('格式化函数', () => {
  it('WEEKDAYS 覆盖周一至周五', () => {
    expect(WEEKDAYS.map((d) => d.label)).toEqual(['周一', '周二', '周三', '周四', '周五'])
  })

  it('formatWeeks 单双周', () => {
    expect(formatWeeks({ weekStart: 5, weekEnd: 5 })).toBe('第 5 周')
    expect(formatWeeks({ weekStart: 1, weekEnd: 16 })).toBe('1–16 周')
  })

  it('formatSlotTime / formatSlot / courseScheduleText', () => {
    const s = slot({ day: 3, start: 3, end: 4, weekStart: 1, weekEnd: 8, location: '水利楼 201' })
    expect(formatSlotTime(s)).toBe('周三 第 3–4 节')
    expect(formatSlot(s)).toBe('周三 第 3–4 节 · 1–8 周 · 水利楼 201')
    const c = course('x', [s, slot({ day: 5, start: 9, end: 10, weekStart: 9, weekEnd: 16 })])
    expect(courseScheduleText(c)).toBe('周三 第 3–4 节（1–8 周）；周五 第 9–10 节（9–16 周）')
  })

  it('formatNumber 整数原样输出、小数保留一位', () => {
    expect(formatNumber(28)).toBe('28')
    expect(formatNumber(26.5)).toBe('26.5')
    expect(formatNumber(2.25)).toBe('2.3')
  })
})

describe('isActiveInWeek', () => {
  const c = course('x', [slot({ weekStart: 1, weekEnd: 8 }), slot({ day: 2, weekStart: 9, weekEnd: 16 })])
  it('按周次区间边界判断', () => {
    expect(isActiveInWeek(c, 1)).toBe(true)
    expect(isActiveInWeek(c, 8)).toBe(true)
    expect(isActiveInWeek(c, 9)).toBe(true)
    expect(isActiveInWeek(c, 16)).toBe(true)
    expect(isActiveInWeek(c, 0)).toBe(false)
    expect(isActiveInWeek(c, 17)).toBe(false)
  })
})

describe('evaluateCourse', () => {
  it('已选课程', () => {
    const c = course('a', [slot()])
    expect(evaluateCourse(c, [c], 28)).toEqual({ status: 'selected', note: '已加入本学期选课清单' })
  })

  it('名额已满', () => {
    const c = course('a', [slot()], { capacity: 40, enrolled: 40 })
    expect(evaluateCourse(c, [], 28)).toEqual({ status: 'full', note: '名额已满（40/40）' })
  })

  it('时间冲突并给出冲突课程与节次', () => {
    const selected = course('a', [slot({ day: 2, start: 3, end: 4 })], { name: '水力学' })
    const target = course('b', [slot({ day: 1 }), slot({ day: 2, start: 4, end: 5 })])
    const result = evaluateCourse(target, [selected], 28)
    expect(result.status).toBe('conflict')
    expect(result.conflictWith).toBe('水力学')
    expect(result.note).toBe('与《水力学》（周二 第 4–5 节）时间冲突')
  })

  it('超出学分上限（整数与小数文案）', () => {
    const selected = course('a', [slot({ day: 1, start: 1, end: 2 })], { credits: 26.5 })
    const target = course('b', [slot({ day: 2 })], { credits: 2 })
    expect(evaluateCourse(target, [selected], 28)).toEqual({
      status: 'credits',
      note: '超出本学期选课学分上限（已选 26.5 / 28 学分）',
    })

    const intSelected = course('a', [slot({ day: 1, start: 1, end: 2 })], { credits: 27 })
    expect(evaluateCourse(target, [intSelected], 28).note).toBe('超出本学期选课学分上限（已选 27 / 28 学分）')
  })

  it('符合条件可选', () => {
    const selected = course('a', [slot({ day: 1 })], { credits: 2 })
    const target = course('b', [slot({ day: 2 })], { credits: 2 })
    expect(evaluateCourse(target, [selected], 28)).toEqual({ status: 'available', note: '符合选课条件' })
  })
})