export function cn(...values: Array<string | false | null | undefined>): string {
  return values.filter(Boolean).join(' ')
}

/** 2026-12-26 → 2026 年 12 月 26 日 */
export function formatDateCn(iso: string): string {
  const [y, m, d] = iso.split('-')
  return `${y} 年 ${Number(m)} 月 ${Number(d)} 日`
}

/** 2026-12-26 → 2026.12.26 */
export function formatDateDot(iso: string): string {
  const [y, m, d] = iso.split('-')
  return `${y}.${String(m).padStart(2, '0')}.${String(d).padStart(2, '0')}`
}

/** 2026-12-26 → 12 月 26 日 */
export function formatMonthDay(iso: string): string {
  const [, m, d] = iso.split('-')
  return `${Number(m)} 月 ${Number(d)} 日`
}

export function formatCredits(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(1)
}

export function getGreeting(date = new Date()): string {
  const hour = date.getHours()
  if (hour < 6) return '夜深了'
  if (hour < 11) return '上午好'
  if (hour < 13) return '中午好'
  if (hour < 18) return '下午好'
  return '晚上好'
}