import { colleges } from '@/data/colleges'
import { courses } from '@/data/courses'
import { newsSorted } from '@/data/news'
import { formatCredits, formatDateDot } from '@/lib/format'

export type SearchKind = 'news' | 'college' | 'major' | 'course'

export interface SearchResult {
  id: string
  kind: SearchKind
  kindLabel: string
  title: string
  subtitle: string
  meta: string
  to: string
}

interface IndexEntry extends SearchResult {
  haystack: string
  haystackCompact: string
  order: number
}

const KIND_LABEL: Record<SearchKind, string> = {
  news: '新闻',
  college: '学院',
  major: '专业',
  course: '课程',
}

let cachedIndex: IndexEntry[] | null = null

function buildIndex(): IndexEntry[] {
  const entries: Array<Omit<IndexEntry, 'order' | 'haystackCompact'>> = []
  const add = (entry: Omit<IndexEntry, 'order' | 'haystackCompact'>) => entries.push(entry)

  for (const item of newsSorted) {
    add({
      id: `news:${item.id}`,
      kind: 'news',
      kindLabel: KIND_LABEL.news,
      title: item.title,
      subtitle: `${item.category} · ${formatDateDot(item.date)}`,
      meta: item.summary,
      to: `/news/${item.id}`,
      haystack: `${item.title} ${item.category} ${item.source} ${item.summary} ${item.body.join(' ')}`,
    })
  }

  for (const college of colleges) {
    add({
      id: `college:${college.slug}`,
      kind: 'college',
      kindLabel: KIND_LABEL.college,
      title: college.name,
      subtitle: `${college.category} · ${college.tagline}`,
      meta: college.intro,
      to: `/schools/${college.slug}`,
      haystack: `${college.name} ${college.nameEn} ${college.category} ${college.tagline} ${college.intro} ${college.dean} ${college.highlights.join(' ')}`,
    })

    college.majors.forEach((major, index) => {
      add({
        id: `major:${college.slug}:${index}`,
        kind: 'major',
        kindLabel: KIND_LABEL.major,
        title: major.name,
        subtitle: `${college.name} · ${major.years} 年制 · ${major.degree}`,
        meta: major.intro,
        to: `/schools/${college.slug}#college-majors-title`,
        haystack: `${major.name} ${major.degree} ${college.name} ${major.intro} ${major.courses.join(' ')}`,
      })
    })
  }

  for (const course of courses) {
    add({
      id: `course:${course.id}`,
      kind: 'course',
      kindLabel: KIND_LABEL.course,
      title: course.name,
      subtitle: `${course.code} · ${course.teacher}`,
      meta: `${course.category} · ${formatCredits(course.credits)} 学分 · ${course.college}`,
      to: `/jwxt/courses?q=${encodeURIComponent(course.name)}`,
      haystack: `${course.name} ${course.code} ${course.teacher} ${course.college} ${course.category} ${course.intro}`,
    })
  }

  return entries.map((entry, order) => {
    const lower = entry.haystack.toLowerCase()
    return {
      ...entry,
      order,
      haystack: lower,
      haystackCompact: lower.replace(/\s+/g, ''),
    }
  })
}

function getIndex(): IndexEntry[] {
  if (!cachedIndex) cachedIndex = buildIndex()
  return cachedIndex
}

function scoreEntry(entry: IndexEntry, tokens: string[], raw: string, compact: string): number {
  if (!tokens.every((token) => entry.haystack.includes(token))) return 0

  const title = entry.title.toLowerCase()
  let score = 0
  if (title === raw) score += 100
  else if (title.startsWith(raw)) score += 70
  else if (title.includes(raw)) score += 50
  else if (entry.haystackCompact.includes(compact)) score += 20

  for (const token of tokens) {
    if (title.includes(token)) score += 12
    else if (entry.subtitle.toLowerCase().includes(token)) score += 5
  }

  return score
}

/** 按标题权重排序，统一检索新闻、学院、专业与课程 */
export function searchSite(rawQuery: string, limit = 12): SearchResult[] {
  const raw = rawQuery.trim().toLowerCase()
  if (!raw) return []
  const tokens = raw.split(/\s+/).filter(Boolean)
  const compact = tokens.join('')

  return getIndex()
    .map((entry) => ({ entry, score: scoreEntry(entry, tokens, raw, compact) }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || a.entry.order - b.entry.order)
    .slice(0, limit)
    .map(({ entry }) => ({
      id: entry.id,
      kind: entry.kind,
      kindLabel: entry.kindLabel,
      title: entry.title,
      subtitle: entry.subtitle,
      meta: entry.meta,
      to: entry.to,
    }))
}