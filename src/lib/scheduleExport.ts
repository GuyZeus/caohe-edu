import type { Course, CourseSlot } from '@/data/courses'
import { PERIOD_ROWS } from '@/lib/schedule'

/** 2026–2027 学年第一学期第 1 周周一（与校园校历一致） */
export const TERM_START_DATE = '2026-09-07'
export const TERM_LABEL = '2026–2027 学年第一学期'
export const SCHEDULE_ICS_FILENAME = 'caohe-schedule-2026-2027-1.ics'

export interface ScheduleIcsOptions {
  termStart?: string
  termLabel?: string
  /** 便于测试注入固定时间戳 */
  now?: Date
}

function parseUtcDate(iso: string): Date {
  const [year, month, day] = iso.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, day))
}

function pad(value: number): string {
  return String(value).padStart(2, '0')
}

function formatDatePart(date: Date): string {
  return `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}`
}

function formatUtcStamp(date: Date): string {
  return `${formatDatePart(date)}T${pad(date.getUTCHours())}${pad(date.getUTCMinutes())}${pad(date.getUTCSeconds())}Z`
}

function timeParts(slot: CourseSlot): { start: string; end: string } {
  const row = PERIOD_ROWS.find((item) => slot.start <= item.end && slot.end >= item.start)
  const [start, end] = (row?.time ?? '08:00–09:40').split('–')
  return { start, end }
}

/** 计算某课程某节次的首次上课日期（本地时间，浮动时区） */
export function slotFirstDate(slot: CourseSlot, termStart = TERM_START_DATE): Date {
  const date = parseUtcDate(termStart)
  date.setUTCDate(date.getUTCDate() + (slot.weekStart - 1) * 7 + (slot.day - 1))
  return date
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
}

/** RFC 5545 行折叠：按 UTF-8 字节数不超过 75 字节换行（续行以空格开头） */
function foldIcsLine(line: string): string {
  const encoder = new TextEncoder()
  if (encoder.encode(line).length <= 75) return line
  const chunks: string[] = []
  let current = ''
  let bytes = 0
  for (const char of line) {
    const charBytes = encoder.encode(char).length
    const limit = chunks.length === 0 ? 75 : 74
    if (bytes + charBytes > limit && current) {
      chunks.push(current)
      current = char
      bytes = charBytes
    } else {
      current += char
      bytes += charBytes
    }
  }
  if (current) chunks.push(current)
  return chunks.join('\r\n ')
}

/** 生成可导入 Apple / Google / Outlook 日历的 .ics 文本（每周重复事件） */
export function buildScheduleIcs(selectedCourses: Course[], options: ScheduleIcsOptions = {}): string {
  const termStart = options.termStart ?? TERM_START_DATE
  const termLabel = options.termLabel ?? TERM_LABEL
  const stamp = formatUtcStamp(options.now ?? new Date())
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Caohe University//Caohe Edu Schedule//ZH',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeIcsText(`漕河大学 ${termLabel} 课表`)}`,
    'X-WR-TIMEZONE:Asia/Shanghai',
  ]

  for (const course of selectedCourses) {
    for (const slot of course.slots) {
      const firstDate = slotFirstDate(slot, termStart)
      const { start, end } = timeParts(slot)
      const count = Math.max(1, slot.weekEnd - slot.weekStart + 1)
      const startIso = `${formatDatePart(firstDate)}T${start.replace(':', '')}00`
      const endIso = `${formatDatePart(firstDate)}T${end.replace(':', '')}00`
      const description = `${course.code} · ${course.teacher} · ${slot.weekStart}-${slot.weekEnd} 周 · ${course.category}`
      lines.push(
        'BEGIN:VEVENT',
        `UID:${course.id}-${slot.day}-${slot.start}-${slot.weekStart}@caohe.edu`,
        `DTSTAMP:${stamp}`,
        `DTSTART:${startIso}`,
        `DTEND:${endIso}`,
        `RRULE:FREQ=WEEKLY;COUNT=${count}`,
        `SUMMARY:${escapeIcsText(course.name)}`,
        `LOCATION:${escapeIcsText(slot.location)}`,
        `DESCRIPTION:${escapeIcsText(description)}`,
        'END:VEVENT',
      )
    }
  }

  lines.push('END:VCALENDAR')
  return `${lines.map(foldIcsLine).join('\r\n')}\r\n`
}

/** 触发浏览器下载 .ics 文件 */
export function downloadScheduleIcs(selectedCourses: Course[]) {
  const blob = new Blob([buildScheduleIcs(selectedCourses)], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = SCHEDULE_ICS_FILENAME
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 0)
}