import { describe, expect, it } from 'vitest'
import { cn, formatCredits, formatDateCn, formatDateDot, formatMonthDay, getGreeting } from './format'

describe('cn', () => {
  it('过滤假值并用空格连接', () => {
    expect(cn('a', false, null, undefined, '', 'b')).toBe('a b')
    expect(cn()).toBe('')
  })
})

describe('日期格式化', () => {
  it('formatDateCn 输出中文日期并去掉前导零', () => {
    expect(formatDateCn('2026-12-26')).toBe('2026 年 12 月 26 日')
    expect(formatDateCn('2026-01-05')).toBe('2026 年 1 月 5 日')
  })

  it('formatDateDot 输出点分日期并补零', () => {
    expect(formatDateDot('2026-12-26')).toBe('2026.12.26')
    expect(formatDateDot('2026-03-09')).toBe('2026.03.09')
  })

  it('formatMonthDay 输出月日', () => {
    expect(formatMonthDay('2026-12-26')).toBe('12 月 26 日')
    expect(formatMonthDay('2026-02-03')).toBe('2 月 3 日')
  })
})

describe('formatCredits', () => {
  it('整数原样、非整数保留一位小数', () => {
    expect(formatCredits(3)).toBe('3')
    expect(formatCredits(2.5)).toBe('2.5')
    expect(formatCredits(0)).toBe('0')
  })
})

describe('getGreeting', () => {
  it.each([
    [5, '夜深了'],
    [6, '上午好'],
    [10, '上午好'],
    [11, '中午好'],
    [12, '中午好'],
    [13, '下午好'],
    [17, '下午好'],
    [18, '晚上好'],
    [23, '晚上好'],
  ])('%i 点 → %s', (hour, expected) => {
    expect(getGreeting(new Date(2026, 0, 1, hour))).toBe(expected)
  })
})