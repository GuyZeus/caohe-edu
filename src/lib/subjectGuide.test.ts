import { describe, expect, it } from 'vitest'
import { colleges } from '@/data/colleges'
import {
  INTEREST_OPTIONS,
  SUBJECT_OPTIONS,
  countSubjectMajors,
  getMajorRequirement,
  isMajorEligible,
  matchSubjectMajors,
} from './subjectGuide'

describe('subjectGuide', () => {
  it('有选科要求的学院与专业覆盖规则生效', () => {
    expect(getMajorRequirement('water', '水利水电工程').requiredSubjects).toEqual(['物理', '化学'])
    expect(getMajorRequirement('humanities', '历史学').requiredSubjects).toEqual(['历史'])
    expect(getMajorRequirement('law', '社会工作').requiredSubjects).toEqual(['思想政治'])
    expect(getMajorRequirement('business', '经济学').requiredSubjects).toEqual(['物理'])
    expect(getMajorRequirement('unknown', '未知专业')).toEqual({
      requiredSubjects: [],
      interest: '人文与传播',
    })
  })

  it('isMajorEligible 要求包含全部必选科目', () => {
    expect(isMajorEligible([], [])).toBe(true)
    expect(isMajorEligible(['物理', '化学'], ['物理', '化学', '生物'])).toBe(true)
    expect(isMajorEligible(['物理', '化学'], ['物理'])).toBe(false)
  })

  it('未选科目时展示全部专业，并可按兴趣方向筛选', () => {
    const all = matchSubjectMajors([])
    expect(all).toHaveLength(countSubjectMajors())
    expect(countSubjectMajors()).toBe(colleges.reduce((sum, c) => sum + c.majors.length, 0))

    const computing = matchSubjectMajors([], '计算机与智能')
    expect(computing.length).toBeGreaterThan(0)
    expect(computing.every((item) => item.college.slug === 'computing')).toBe(true)

    for (const interest of INTEREST_OPTIONS) {
      expect(matchSubjectMajors([], interest).every((item) => item.interest === interest)).toBe(true)
    }
  })

  it('已选科目时按专业要求过滤，并忽略未知科目', () => {
    const withPhysics = matchSubjectMajors(['物理', '不存在科目'])
    expect(withPhysics.length).toBeGreaterThan(0)
    const water = withPhysics.filter((item) => item.college.slug === 'water')
    expect(water.length).toBe(0)

    const withPhysicsAndChemistry = matchSubjectMajors(['物理', '化学'])
    expect(withPhysicsAndChemistry.some((item) => item.college.slug === 'water')).toBe(true)
    expect(withPhysicsAndChemistry.some((item) => item.major.name === '历史学')).toBe(false)

    const history = matchSubjectMajors(['历史'], '人文与传播')
    expect(history.some((item) => item.major.name === '历史学')).toBe(true)
    expect(history.every((item) => item.college.slug === 'humanities')).toBe(true)
  })

  it('SUBJECT_OPTIONS 覆盖 7 门选考科目', () => {
    expect(SUBJECT_OPTIONS).toHaveLength(7)
    expect(new Set(SUBJECT_OPTIONS).size).toBe(7)
  })
})