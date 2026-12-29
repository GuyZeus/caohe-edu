import type { GradeRecord } from '@/data/grades'

/** 成绩 → 绩点（与 data/grades.ts 中的 gpaRules 保持一致） */
export function scoreToGradePoint(score: number): number {
  if (score >= 90) return 4.0
  if (score >= 85) return 3.7
  if (score >= 82) return 3.3
  if (score >= 78) return 3.0
  if (score >= 75) return 2.7
  if (score >= 72) return 2.3
  if (score >= 68) return 2.0
  if (score >= 64) return 1.5
  if (score >= 60) return 1.0
  return 0
}

export function scoreLevel(score: number): string {
  if (score >= 90) return '优秀'
  if (score >= 80) return '良好'
  if (score >= 70) return '中等'
  if (score >= 60) return '及格'
  return '不及格'
}

export interface GpaSummary {
  /** 平均学分绩点 */
  gpa: number
  /** 加权平均分 */
  weightedAvg: number
  /** 总学分 */
  credits: number
  /** 课程门数 */
  courseCount: number
  /** 及格课程学分 */
  passedCredits: number
}

export function summarizeGrades(records: GradeRecord[]): GpaSummary {
  const credits = records.reduce((sum, r) => sum + r.credit, 0)
  const pointSum = records.reduce((sum, r) => sum + scoreToGradePoint(r.score) * r.credit, 0)
  const scoreSum = records.reduce((sum, r) => sum + r.score * r.credit, 0)
  return {
    gpa: credits ? pointSum / credits : 0,
    weightedAvg: credits ? scoreSum / credits : 0,
    credits,
    courseCount: records.length,
    passedCredits: records.filter((r) => r.score >= 60).reduce((s, r) => s + r.credit, 0),
  }
}

export function formatGpa(value: number): string {
  return value.toFixed(2)
}