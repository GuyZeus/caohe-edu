import { describe, expect, it } from 'vitest'
import { ARTICLE_MIN_OUTLINE_PARAGRAPHS, buildArticleOutline } from './newsReading'

describe('buildArticleOutline', () => {
  it('短于 4 段的文章不生成目录', () => {
    expect(buildArticleOutline([])).toEqual([])
    expect(buildArticleOutline(['第一段', '第二段', '第三段'])).toEqual([])
  })

  it('达到阈值的文章按段落生成锚点与摘要标签', () => {
    const body = [
      '  漕河大学  举行2026年春季运动会  ',
      '短段落',
      '这是一段超过十六个字的正文段落，用来验证省略号截断逻辑',
      '第四段',
    ]
    expect(ARTICLE_MIN_OUTLINE_PARAGRAPHS).toBe(4)
    const outline = buildArticleOutline(body)
    expect(outline).toHaveLength(4)
    expect(outline[0]).toEqual({
      id: 'article-section-1',
      label: '漕河大学 举行2026年春季运动…',
      index: 0,
    })
    expect(outline[1]).toEqual({ id: 'article-section-2', label: '短段落', index: 1 })
    expect(outline[2].label.length).toBeLessThanOrEqual(17)
    expect(outline[2].label.endsWith('…')).toBe(true)
    expect(outline[3].id).toBe('article-section-4')
  })
})