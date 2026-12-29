import { describe, expect, it } from 'vitest'
import { colleges } from '@/data/colleges'
import { searchSite } from '@/lib/search'

describe('searchSite', () => {
  it('空查询返回空数组', () => {
    expect(searchSite('')).toEqual([])
    expect(searchSite('   ')).toEqual([])
  })

  it('精确命中课程名称并生成选课中心链接', () => {
    const results = searchSite('高等数学（三）')
    expect(results.length).toBeGreaterThan(0)
    expect(results[0]).toMatchObject({
      kind: 'course',
      kindLabel: '课程',
      title: '高等数学（三）',
      to: `/jwxt/courses?q=${encodeURIComponent('高等数学（三）')}`,
    })
  })

  it('检索学院与专业并返回对应链接', () => {
    const college = searchSite('水利与环境学院').find((item) => item.kind === 'college')
    expect(college).toBeDefined()
    expect(college?.title).toBe('水利与环境学院')
    expect(college?.to).toBe(`/schools/${colleges[0].slug}`)

    const major = searchSite('水文与水资源工程').find((item) => item.kind === 'major')
    expect(major).toBeDefined()
    expect(major?.to).toBe(`/schools/${colleges[0].slug}#college-majors-title`)
  })

  it('检索新闻正文与标题，支持兜底跳转通知', () => {
    const results = searchSite('期末考试安排')
    expect(results.some((item) => item.kind === 'news' && item.to === '/news/final-exam-arrangement')).toBe(true)
  })

  it('支持多关键词与英文大小写不敏感检索', () => {
    const python = searchSite('PYTHON 程序设计')
    expect(python.some((item) => item.kind === 'course' && item.title === 'Python 程序设计')).toBe(true)

    const combined = searchSite('水利 学院')
    expect(combined.length).toBeGreaterThan(0)
    expect(combined.every((item) => item.title.length > 0)).toBe(true)
  })

  it('限制返回条数且无匹配时返回空数组', () => {
    expect(searchSite('水利', 2)).toHaveLength(2)
    expect(searchSite('zzzz不存在的关键词')).toEqual([])
  })
})