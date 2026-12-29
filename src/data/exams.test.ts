import { describe, expect, it } from 'vitest'
import { courses, initialSelectedCourseIds } from '@/data/courses'
import { EXAM_WEEK, buildExamSchedule, examDateParts, getExamInfo } from '@/data/exams'

const selected = initialSelectedCourseIds
  .map((id) => courses.find((course) => course.id === id))
  .filter((course): course is (typeof courses)[number] => Boolean(course))

describe('exams data', () => {
  it('默认已选 9 门课都有考试安排并按日期与时间排序', () => {
    const schedule = buildExamSchedule(selected)
    expect(schedule).toHaveLength(9)
    for (let i = 1; i < schedule.length; i += 1) {
      const prev = `${schedule[i - 1].exam.date} ${schedule[i - 1].exam.start}`
      const next = `${schedule[i].exam.date} ${schedule[i].exam.start}`
      expect(prev.localeCompare(next)).toBeLessThanOrEqual(0)
    }
    expect(schedule[0].course.id).toBe('c-pe4')
    expect(schedule[schedule.length - 1].course.id).toBe('c-innovation-basics')
  })

  it('预置考场信息覆盖考试周且均为工作日', () => {
    for (const { exam } of buildExamSchedule(selected)) {
      expect(exam.date >= EXAM_WEEK.start && exam.date <= EXAM_WEEK.end).toBe(true)
      expect(exam.start < exam.end).toBe(true)
      expect(exam.room.length).toBeGreaterThan(0)
      expect(exam.seat).toMatch(/号$/)
      const { weekday } = examDateParts(exam.date)
      expect(['周一', '周二', '周三', '周四', '周五']).toContain(weekday)
    }
  })

  it('物理课考场与座位号固定可复现', () => {
    const math = courses.find((course) => course.id === 'c-math3')!
    expect(getExamInfo(math)).toEqual({
      date: '2027-01-05',
      start: '09:00',
      end: '11:00',
      room: '明德楼 A301',
      seat: '18 号',
    })
  })

  it('选修课会生成稳定的演示考场并同步到安排中', () => {
    const elective = courses.find((course) => course.id === 'c-python')!
    const first = getExamInfo(elective)
    const second = getExamInfo(elective)
    expect(first).toEqual(second)
    expect(first.date >= EXAM_WEEK.start && first.date <= EXAM_WEEK.end).toBe(true)
    expect(first.room).toBe(elective.slots[0]?.location ?? '明德楼 A101')
    expect(buildExamSchedule([elective])).toEqual([{ course: elective, exam: first }])
    expect(buildExamSchedule([])).toEqual([])
  })

  it('日期标签与星期计算正确', () => {
    expect(examDateParts('2027-01-04')).toEqual({ label: '1 月 4 日', weekday: '周一' })
    expect(examDateParts('2027-01-15')).toEqual({ label: '1 月 15 日', weekday: '周五' })
  })
})