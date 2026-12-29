import { describe, expect, it } from 'vitest'
import { courses } from '@/data/courses'
import { ROUND_META, ROUND_ORDER, nextRound, parseRound, parseWaitlist, waitlistAhead, waitlistRank } from './enrollment'

const fullCourse = courses.find((course) => course.enrolled >= course.capacity)!
const openCourse = courses.find((course) => course.enrolled < course.capacity)!

describe('选课轮次', () => {
  it('parseRound 只接受已知轮次，其余回退预选', () => {
    expect(parseRound('pre')).toBe('pre')
    expect(parseRound('main')).toBe('main')
    expect(parseRound('adjust')).toBe('adjust')
    expect(parseRound(null)).toBe('pre')
    expect(parseRound('unknown')).toBe('pre')
    expect(parseRound('')).toBe('pre')
  })

  it('nextRound 按预选→正选→补退选→预选循环', () => {
    expect(nextRound('pre')).toBe('main')
    expect(nextRound('main')).toBe('adjust')
    expect(nextRound('adjust')).toBe('pre')
    expect(ROUND_ORDER).toEqual(['pre', 'main', 'adjust'])
  })

  it('轮次元信息完整，仅补退选阶段关闭候补', () => {
    expect(ROUND_META.pre.waitlistOpen).toBe(true)
    expect(ROUND_META.main.waitlistOpen).toBe(true)
    expect(ROUND_META.adjust.waitlistOpen).toBe(false)
    for (const id of ROUND_ORDER) {
      expect(ROUND_META[id].label.length).toBeGreaterThan(0)
      expect(ROUND_META[id].window.length).toBeGreaterThan(0)
      expect(ROUND_META[id].description.length).toBeGreaterThan(0)
    }
  })
})

describe('候补队列', () => {
  it('满员课程的候补顺位是固定且稳定的', () => {
    expect(waitlistAhead(fullCourse)).toBeGreaterThanOrEqual(1)
    expect(waitlistRank(fullCourse)).toBe(waitlistAhead(fullCourse) + 1)
    expect(waitlistRank(fullCourse)).toBe(waitlistRank(fullCourse))
    expect(waitlistAhead({ ...fullCourse, id: 'not-real' })).toBe(0)
  })

  it('parseWaitlist 校验脏数据、重复、已选课程与非满员课程', () => {
    expect(parseWaitlist(null, [])).toEqual([])
    expect(parseWaitlist('{broken', [])).toEqual([])
    expect(parseWaitlist('{"a":1}', [])).toEqual([])

    const raw = JSON.stringify([
      fullCourse.id,
      fullCourse.id,
      openCourse.id,
      'ghost',
      42,
      null,
      { id: fullCourse.id },
    ])
    expect(parseWaitlist(raw, [])).toEqual([fullCourse.id])
    expect(parseWaitlist(raw, [fullCourse.id])).toEqual([])
  })
})