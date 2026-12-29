import type { GradeRecord } from '@/data/grades'
import { describe, expect, it } from 'vitest'
import { formatGpa, scoreLevel, scoreToGradePoint, summarizeGrades } from './gpa'

describe('scoreToGradePoint', () => {
  it.each([
    [100, 4.0],
    [90, 4.0],
    [89, 3.7],
    [85, 3.7],
    [84, 3.3],
    [82, 3.3],
    [81, 3.0],
    [78, 3.0],
    [77, 2.7],
    [75, 2.7],
    [74, 2.3],
    [72, 2.3],
    [71, 2.0],
    [68, 2.0],
    [67, 1.5],
    [64, 1.5],
    [63, 1.0],
    [60, 1.0],
    [59, 0],
    [0, 0],
  ])('%i 分 → 绩点 %f', (score, expected) => {
    expect(scoreToGradePoint(score)).toBe(expected)
  })
})

describe('scoreLevel', () => {
  it.each([
    [100, '优秀'],
    [90, '优秀'],
    [89, '良好'],
    [80, '良好'],
    [79, '中等'],
    [70, '中等'],
    [69, '及格'],
    [60, '及格'],
    [59, '不及格'],
    [0, '不及格'],
  ])('%i 分 → %s', (score, expected) => {
    expect(scoreLevel(score)).toBe(expected)
  })
})

describe('summarizeGrades', () => {
  const records: GradeRecord[] = [
    { termId: 't1', course: 'A', category: '必修', credit: 4, score: 90 },
    { termId: 't1', course: 'B', category: '必修', credit: 2, score: 75 },
    { termId: 't1', course: 'C', category: '通识', credit: 1, score: 55 },
  ]

  it('计算加权绩点、加权均分与及格学分', () => {
    const summary = summarizeGrades(records)
    expect(summary.credits).toBe(7)
    expect(summary.courseCount).toBe(3)
    expect(summary.passedCredits).toBe(6)
    expect(summary.gpa).toBeCloseTo((4 * 4 + 2 * 2.7) / 7, 10)
    expect(summary.weightedAvg).toBeCloseTo((4 * 90 + 2 * 75 + 1 * 55) / 7, 10)
  })

  it('空成绩返回全 0，不出现除零', () => {
    expect(summarizeGrades([])).toEqual({
      gpa: 0,
      weightedAvg: 0,
      credits: 0,
      courseCount: 0,
      passedCredits: 0,
    })
  })
})

describe('formatGpa', () => {
  it('保留两位小数', () => {
    expect(formatGpa(3.0567)).toBe('3.06')
    expect(formatGpa(4)).toBe('4.00')
    expect(formatGpa(0)).toBe('0.00')
  })
})