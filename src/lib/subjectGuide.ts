import { colleges, type College, type Major } from '@/data/colleges'

export const SUBJECT_OPTIONS = ['物理', '化学', '生物', '思想政治', '历史', '地理', '技术'] as const
export type Subject = (typeof SUBJECT_OPTIONS)[number]

export const INTEREST_OPTIONS = [
  '水利环境',
  '计算机与智能',
  '机械与能源',
  '生命科学',
  '人文与传播',
  '经管与法律',
  '艺术与教育',
] as const
export type Interest = (typeof INTEREST_OPTIONS)[number]
export type InterestFilter = '全部' | Interest

export interface MajorMatch {
  college: College
  major: Major
  requiredSubjects: Subject[]
  interest: Interest
}

const COLLEGE_INTEREST: Record<string, Interest> = {
  water: '水利环境',
  computing: '计算机与智能',
  mechanical: '机械与能源',
  life: '生命科学',
  humanities: '人文与传播',
  business: '经管与法律',
  law: '经管与法律',
  art: '艺术与教育',
  education: '艺术与教育',
}

const COLLEGE_REQUIRED: Record<string, Subject[]> = {
  water: ['物理', '化学'],
  computing: ['物理', '化学'],
  mechanical: ['物理', '化学'],
  life: ['化学', '生物'],
  humanities: [],
  business: [],
  law: [],
  art: [],
  education: [],
}

/** 个别专业的选科要求与兴趣方向覆盖学院默认值 */
const MAJOR_OVERRIDES: Record<string, { required?: Subject[]; interest?: Interest }> = {
  'humanities:历史学': { required: ['历史'] },
  'law:社会工作': { required: ['思想政治'] },
  'business:经济学': { required: ['物理'] },
  'business:金融学': { required: ['物理'] },
  'business:国际经济与贸易': { required: ['物理'] },
}

export function getMajorRequirement(
  collegeSlug: string,
  majorName: string,
): { requiredSubjects: Subject[]; interest: Interest } {
  const override = MAJOR_OVERRIDES[`${collegeSlug}:${majorName}`]
  return {
    requiredSubjects: override?.required ?? COLLEGE_REQUIRED[collegeSlug] ?? [],
    interest: override?.interest ?? COLLEGE_INTEREST[collegeSlug] ?? '人文与传播',
  }
}

export function isMajorEligible(required: readonly Subject[], selected: readonly Subject[]): boolean {
  return required.every((subject) => selected.includes(subject))
}

/**
 * 按选考科目与兴趣方向匹配可报专业：
 * - 未选择任何科目时展示全部专业（仅按兴趣筛选）
 * - 已选择科目时，专业要求科目必须全部包含在已选科目中
 */
export function matchSubjectMajors(
  selectedSubjects: readonly string[],
  interest: InterestFilter = '全部',
): MajorMatch[] {
  const selected = SUBJECT_OPTIONS.filter((subject) => selectedSubjects.includes(subject))
  const results: MajorMatch[] = []
  for (const college of colleges) {
    for (const major of college.majors) {
      const requirement = getMajorRequirement(college.slug, major.name)
      if (interest !== '全部' && requirement.interest !== interest) continue
      if (selected.length > 0 && !isMajorEligible(requirement.requiredSubjects, selected)) continue
      results.push({
        college,
        major,
        requiredSubjects: requirement.requiredSubjects,
        interest: requirement.interest,
      })
    }
  }
  return results
}

export function countSubjectMajors(): number {
  return colleges.reduce((sum, college) => sum + college.majors.length, 0)
}