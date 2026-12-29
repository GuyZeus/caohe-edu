import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Course, CourseSlot } from '@/data/courses'
import {
  SCHEDULE_ICS_FILENAME,
  TERM_LABEL,
  TERM_START_DATE,
  buildScheduleIcs,
  downloadScheduleIcs,
  slotFirstDate,
} from '@/lib/scheduleExport'

function makeSlot(overrides: Partial<CourseSlot> = {}): CourseSlot {
  return { day: 1, start: 1, end: 2, weekStart: 1, weekEnd: 16, location: '明德楼 A101', ...overrides }
}

function makeCourse(overrides: Partial<Course> = {}): Course {
  return {
    id: 'c-test',
    code: 'TEST101',
    name: '测试课程',
    teacher: '张老师',
    college: '水利与环境学院',
    category: '必修',
    credits: 2,
    hours: 32,
    capacity: 60,
    enrolled: 20,
    intro: '用于测试的课程',
    slots: [makeSlot()],
    ...overrides,
  }
}

describe('scheduleExport', () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('以第 1 周周一为基准计算首次上课日期', () => {
    expect(TERM_START_DATE).toBe('2026-09-07')
    expect(slotFirstDate(makeSlot()).toISOString().slice(0, 10)).toBe('2026-09-07')
    expect(slotFirstDate(makeSlot({ day: 3 })).toISOString().slice(0, 10)).toBe('2026-09-09')
    expect(slotFirstDate(makeSlot({ weekStart: 3, day: 5 })).toISOString().slice(0, 10)).toBe('2026-09-25')
  })

  it('生成符合 RFC 5545 的每周重复日程', () => {
    const course = makeCourse({
      slots: [
        makeSlot({ day: 1, start: 1, end: 2, weekStart: 1, weekEnd: 16 }),
        makeSlot({ day: 3, start: 3, end: 4, weekStart: 3, weekEnd: 10, location: '水利楼 201' }),
      ],
    })
    const ics = buildScheduleIcs([course], { now: new Date(Date.UTC(2026, 11, 1, 8, 30, 0)) })

    expect(ics.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true)
    expect(ics.endsWith('END:VCALENDAR\r\n')).toBe(true)
    expect(ics).toContain(`X-WR-CALNAME:漕河大学 ${TERM_LABEL} 课表`)
    expect(ics).toContain('DTSTAMP:20261201T083000Z')
    expect(ics).toContain('UID:c-test-1-1-1@caohe.edu')
    expect(ics).toContain('DTSTART:20260907T080000')
    expect(ics).toContain('DTEND:20260907T094000')
    expect(ics).toContain('RRULE:FREQ=WEEKLY;COUNT=16')
    expect(ics).toContain('UID:c-test-3-3-3@caohe.edu')
    expect(ics).toContain('DTSTART:20260923T100000')
    expect(ics).toContain('DTEND:20260923T114000')
    expect(ics).toContain('RRULE:FREQ=WEEKLY;COUNT=8')
    expect(ics).toContain('LOCATION:水利楼 201')
    expect(ics).toContain('DESCRIPTION:TEST101 · 张老师 · 3-10 周 · 必修')
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(2)

    const shortTerm = buildScheduleIcs([course], { termStart: '2026-09-14', termLabel: '测试学期' })
    expect(shortTerm).toContain('X-WR-CALNAME:漕河大学 测试学期 课表')
    expect(shortTerm).toContain('DTSTART:20260914T080000')
  })

  it('转义特殊字符并按 UTF-8 字节折叠超长行', () => {
    const course = makeCourse({
      name: '测试,课程;含\\反斜杠与\n换行以及非常非常非常非常非常非常非常非常长的课程名称',
      slots: [makeSlot({ location: '明德楼, A101; 东侧' })],
    })
    const ics = buildScheduleIcs([course], { now: new Date(Date.UTC(2026, 0, 2, 3, 4, 5)) })

    expect(ics).toContain('SUMMARY:测试\\,课程\\;含\\\\反斜杠与\\n换行')
    expect(ics).toContain('LOCATION:明德楼\\, A101\\; 东侧')
    expect(ics).toContain('\r\n ')
    const encoder = new TextEncoder()
    for (const line of ics.split('\r\n')) {
      expect(encoder.encode(line).length).toBeLessThanOrEqual(75)
    }
  })

  it('未知节次回退到默认时间', () => {
    const ics = buildScheduleIcs([makeCourse({ slots: [makeSlot({ start: 11, end: 12 })] })], {
      now: new Date(Date.UTC(2026, 0, 1)),
    })
    expect(ics).toContain('DTSTART:20260907T080000')
    expect(ics).toContain('DTEND:20260907T094000')
  })

  it('触发浏览器下载 .ics 并在之后释放对象 URL', () => {
    vi.useFakeTimers()
    let captured: Blob | undefined
    const createObjectURL = vi.fn((blob: Blob) => {
      captured = blob
      return 'blob:caohe-schedule'
    })
    const revokeObjectURL = vi.fn()
    vi.stubGlobal('URL', { ...URL, createObjectURL, revokeObjectURL })
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})

    downloadScheduleIcs([makeCourse()])

    expect(createObjectURL).toHaveBeenCalledTimes(1)
    expect(captured?.type).toBe('text/calendar;charset=utf-8')
    expect(click).toHaveBeenCalledTimes(1)
    expect(document.querySelector('a[download]')).toBeNull()
    vi.runAllTimers()
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:caohe-schedule')
    expect(SCHEDULE_ICS_FILENAME).toBe('caohe-schedule-2026-2027-1.ics')
  })
})