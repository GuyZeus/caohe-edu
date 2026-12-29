import type { CourseCategory } from '@/data/courses'
import type { GradeRecord } from '@/data/grades'
import { summarizeGrades } from '@/lib/gpa'

export interface TermGpaPoint {
  termId: string
  label: string
  gpa: number
  credits: number
  courseCount: number
}

export interface CategoryCredit {
  category: CourseCategory
  credits: number
  count: number
  /** 占当前范围内总学分的百分比（0–100） */
  share: number
}

export type ScoreBucketKey = 'excellent' | 'good' | 'medium' | 'pass' | 'fail'

export interface ScoreBucket {
  key: ScoreBucketKey
  label: string
  range: string
  count: number
}

/** 按时间正序统计各学期 GPA，空学期自动跳过 */
export function buildTermGpaSeries(
  records: GradeRecord[],
  orderedTerms: Array<{ id: string; shortLabel: string }>,
): TermGpaPoint[] {
  const result: TermGpaPoint[] = []
  for (const term of orderedTerms) {
    const termRecords = records.filter((record) => record.termId === term.id)
    if (termRecords.length === 0) continue
    const summary = summarizeGrades(termRecords)
    result.push({
      termId: term.id,
      label: term.shortLabel,
      gpa: summary.gpa,
      credits: summary.credits,
      courseCount: summary.courseCount,
    })
  }
  return result
}

/** 学分构成：按课程类别聚合学分、门数与占比 */
export function summarizeCategoryCredits(records: GradeRecord[]): CategoryCredit[] {
  const categories: CourseCategory[] = ['必修', '限选', '通识', '体育']
  const total = records.reduce((sum, record) => sum + record.credit, 0)
  return categories
    .map((category) => {
      const list = records.filter((record) => record.category === category)
      const credits = list.reduce((sum, record) => sum + record.credit, 0)
      return {
        category,
        credits,
        count: list.length,
        share: total ? (credits / total) * 100 : 0,
      }
    })
    .filter((item) => item.count > 0)
}

/** 成绩分布：按优秀 / 良好 / 中等 / 及格 / 不及格五档统计门数 */
export function scoreDistribution(records: GradeRecord[]): ScoreBucket[] {
  const buckets: Array<Omit<ScoreBucket, 'count'>> = [
    { key: 'excellent', label: '优秀', range: '90–100' },
    { key: 'good', label: '良好', range: '80–89' },
    { key: 'medium', label: '中等', range: '70–79' },
    { key: 'pass', label: '及格', range: '60–69' },
    { key: 'fail', label: '不及格', range: '< 60' },
  ]
  return buckets.map((bucket) => {
    const count = records.filter((record) => {
      if (bucket.key === 'excellent') return record.score >= 90
      if (bucket.key === 'good') return record.score >= 80 && record.score < 90
      if (bucket.key === 'medium') return record.score >= 70 && record.score < 80
      if (bucket.key === 'pass') return record.score >= 60 && record.score < 70
      return record.score < 60
    }).length
    return { ...bucket, count }
  })
}

/** 学期短标签压缩为 24/25-1，用于折线图横轴 */
export function compactTermLabel(shortLabel: string): string {
  return shortLabel.replace(/^20(\d{2})[–-]20(\d{2})-(\d)$/, '$1/$2-$3')
}