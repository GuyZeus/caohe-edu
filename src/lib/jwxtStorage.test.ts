import { initialSelectedCourseIds } from '@/data/courses'
import { demoStudent } from '@/data/student'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  SELECTED_KEY,
  SESSION_KEY,
  loadSelectedIds,
  loadSession,
  parseSelectedIds,
  parseSession,
  readStorage,
  writeStorage,
} from './jwxtStorage'

const initial = [...initialSelectedCourseIds]

beforeEach(() => {
  window.localStorage.clear()
})

describe('parseSession', () => {
  it('只接受当前演示学号', () => {
    expect(parseSession(demoStudent.id)).toBe(demoStudent.id)
    expect(parseSession(null)).toBeNull()
    expect(parseSession('')).toBeNull()
    expect(parseSession('"another"')).toBeNull()
    expect(parseSession('{bad json')).toBeNull()
  })
})

describe('parseSelectedIds', () => {
  it('缺失或损坏的数据回退到初始课表，且返回新数组', () => {
    for (const raw of [null, '', 'not json', '{}', '"text"', '123', 'true', 'null']) {
      const result = parseSelectedIds(raw)
      expect(result).toEqual(initial)
      result.push('mutated')
      expect(initialSelectedCourseIds).not.toContain('mutated')
    }
  })

  it('丢弃非字符串、未知 ID 与重复项，保留合法可选课程', () => {
    const raw = JSON.stringify(['c-water-planning', 'ghost', 'c-water-planning', 42, null, {}, 'c-water-literature'])
    expect(parseSelectedIds(raw)).toEqual([...initial, 'c-water-planning'])
  })

  it('满员课程被丢弃', () => {
    const raw = JSON.stringify(['c-python', 'c-water-planning'])
    expect(parseSelectedIds(raw)).toEqual([...initial, 'c-water-planning'])
  })

  it('与已保留课程冲突的追加项被丢弃', () => {
    // c-water-literature 与初始课程时间冲突
    expect(parseSelectedIds(JSON.stringify(['c-water-literature']))).toEqual(initial)
  })

  it('超出学分上限的追加项被丢弃', () => {
    // 初始 24 学分 + c-water-planning(2.5) = 26.5；再加 c-ecology(2) 超过 28
    expect(parseSelectedIds(JSON.stringify(['c-water-planning', 'c-ecology']))).toEqual([...initial, 'c-water-planning'])
    // 顺序相反时保留先加入的 c-ecology(2)，后加入的 c-water-planning 因 26 + 2.5 > 28 被丢弃
    expect(parseSelectedIds(JSON.stringify(['c-ecology', 'c-water-planning']))).toEqual([...initial, 'c-ecology'])
  })
})

describe('readStorage / writeStorage', () => {
  it('正常读写与删除', () => {
    expect(readStorage(SESSION_KEY)).toBeNull()
    writeStorage(SESSION_KEY, 'abc')
    expect(readStorage(SESSION_KEY)).toBe('abc')
    writeStorage(SESSION_KEY, null)
    expect(readStorage(SESSION_KEY)).toBeNull()
  })

  it('存储不可用时静默降级，不抛异常', () => {
    const getSpy = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('denied')
    })
    expect(readStorage(SESSION_KEY)).toBeNull()
    getSpy.mockRestore()

    const setSpy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota')
    })
    expect(() => writeStorage(SESSION_KEY, 'abc')).not.toThrow()
    setSpy.mockRestore()

    const removeSpy = vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new Error('denied')
    })
    expect(() => writeStorage(SESSION_KEY, null)).not.toThrow()
    removeSpy.mockRestore()
  })
})

describe('loadSession / loadSelectedIds', () => {
  it('从 localStorage 读取并校验', () => {
    expect(loadSession()).toBeNull()
    window.localStorage.setItem(SESSION_KEY, demoStudent.id)
    expect(loadSession()).toBe(demoStudent.id)

    expect(loadSelectedIds()).toEqual(initial)
    window.localStorage.setItem(SELECTED_KEY, JSON.stringify(['c-water-planning']))
    expect(loadSelectedIds()).toEqual([...initial, 'c-water-planning'])
  })
})