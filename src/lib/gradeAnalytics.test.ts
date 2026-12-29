import { describe, expect, it } from 'vitest'
import { terms } from '@/data/courses'
import { gradeRecords, type GradeRecord } from '@/data/grades'
import {
  buildTermGpaSeries,
  compactTermLabel,
  scoreDistribution,
  summarizeCategoryCredits,
} from '@/lib/gradeAnalytics'

const synthetic: GradeRecord[] = [
  { termId: 't1', course: 'A', category: '必修', credit: 4, score: 95 },
  { termId: 't1', course: 'B', category: '必修', credit: 2, score: 90 },
  { termId: 't2', course: 'C', category: '限选', credit: 3, score: 80 },
  { termId: 't2', course: 'D', category: '通识', credit: 2, score: 70 },
  { termId: 't3', course: 'E', category: '体育', credit: 1, score: 60 },
  { termId: 't3', course: 'F', category: '必修', credit: 1, score: 59 },
]

describe('gradeAnalytics', () => {
  it('按时间顺序生成学期 GPA 序列并跳过空学期', () => {
    const series = buildTermGpaSeries(synthetic, [
      { id: 't1', shortLabel: '2024–2025-1' },
      { id: 'empty', shortLabel: '2024–2025-2' },
      { id: 't2', shortLabel: '2025–2026-1' },
      { id: 't3', shortLabel: '2025–2026-2' },
    ])

    expect(series.map((point) => point.termId)).toEqual(['t1', 't2', 't3'])
    expect(series[0]).toMatchObject({ label: '2024–2025-1', credits: 6, courseCount: 2 })
    expect(series[0].gpa).toBeGreaterThan(3.5)
    expect(series[2].credits).toBe(2)
    expect(buildTermGpaSeries([], [{ id: 't1', shortLabel: 'x' }])).toEqual([])
  })

  it('汇总真实成绩记录的学期趋势', () => {
    const ordered = [...terms].reverse().filter((term) => !term.isCurrent)
    const series = buildTermGpaSeries(gradeRecords, ordered)
    expect(series.length).toBeGreaterThanOrEqual(4)
    expect(series.every((point) => point.gpa > 0 && point.gpa <= 4)).toBe(true)
  })

  it('按类别统计学分构成与占比', () => {
    const credits = summarizeCategoryCredits(synthetic)
    expect(credits.map((item) => item.category)).toEqual(['必修', '限选', '通识', '体育'])
    expect(credits[0]).toMatchObject({ category: '必修', credits: 7, count: 3 })
    expect(credits[0].share).toBeCloseTo((7 / 13) * 100)
    expect(credits[1].share).toBeCloseTo((3 / 13) * 100)
    expect(summarizeCategoryCredits([])).toEqual([])
  })

  it('按五档统计成绩分布并覆盖边界分数', () => {
    expect(scoreDistribution(synthetic).map((bucket) => bucket.count)).toEqual([2, 1, 1, 1, 1])
    const buckets = scoreDistribution([
      { termId: 't', course: 'a', category: '必修', credit: 1, score: 100 },
      { termId: 't', course: 'b', category: '必修', credit: 1, score: 89 },
      { termId: 't', course: 'c', category: '必修', credit: 1, score: 79 },
      { termId: 't', course: 'd', category: '必修', credit: 1, score: 69 },
    ])
    expect(buckets.map((bucket) => [bucket.key, bucket.count])).toEqual([
      ['excellent', 1],
      ['good', 1],
      ['medium', 1],
      ['pass', 1],
      ['fail', 0],
    ])
  })

  it('压缩学期短标签用于横轴', () => {
    expect(compactTermLabel('2024–2025-1')).toBe('24/25-1')
    expect(compactTermLabel('2025-2026-2')).toBe('25/26-2')
    expect(compactTermLabel('其他标签')).toBe('其他标签')
  })
})