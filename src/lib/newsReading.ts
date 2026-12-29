export interface OutlineItem {
  id: string
  label: string
  index: number
}

export const ARTICLE_MIN_OUTLINE_PARAGRAPHS = 4

function excerptParagraph(text: string, max = 16): string {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= max) return clean
  return `${clean.slice(0, max).trimEnd()}…`
}

/** 长文自动生成段落目录（锚点定位正文段落） */
export function buildArticleOutline(body: string[]): OutlineItem[] {
  if (body.length < ARTICLE_MIN_OUTLINE_PARAGRAPHS) return []
  return body.map((paragraph, index) => ({
    id: `article-section-${index + 1}`,
    label: excerptParagraph(paragraph),
    index,
  }))
}