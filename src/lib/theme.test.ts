import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { ThemePreference } from '@/lib/theme'

async function loadThemeModule() {
  vi.resetModules()
  return import('@/lib/theme')
}

function setMeta() {
  document.head.innerHTML = '<meta name="color-scheme" content="light dark" />'
}

describe('theme store', () => {
  beforeEach(() => {
    localStorage.clear()
    setMeta()
    document.head.querySelector('meta[name="color-scheme"]')?.setAttribute('content', 'light dark')
  })

  it('默认跟随系统，并同步 meta 为 light dark', async () => {
    const theme = await loadThemeModule()
    expect(theme.getThemePreference()).toBe('system')
    expect(document.querySelector('meta[name="color-scheme"]')?.getAttribute('content')).toBe('light dark')
  })

  it('切换浅色 / 深色会写入 localStorage 并更新 meta', async () => {
    const theme = await loadThemeModule()
    theme.setThemePreference('light')
    expect(theme.getThemePreference()).toBe('light')
    expect(localStorage.getItem('caohe.theme.v1')).toBe('light')
    expect(document.querySelector('meta[name="color-scheme"]')?.getAttribute('content')).toBe('light')

    theme.setThemePreference('dark')
    expect(localStorage.getItem('caohe.theme.v1')).toBe('dark')
    expect(document.querySelector('meta[name="color-scheme"]')?.getAttribute('content')).toBe('dark')

    theme.setThemePreference('system')
    expect(localStorage.getItem('caohe.theme.v1')).toBeNull()
    expect(document.querySelector('meta[name="color-scheme"]')?.getAttribute('content')).toBe('light dark')
  })

  it('非法偏好回退为跟随系统', async () => {
    const theme = await loadThemeModule()
    theme.setThemePreference('sepia' as ThemePreference)
    expect(theme.getThemePreference()).toBe('system')
    expect(localStorage.getItem('caohe.theme.v1')).toBeNull()
  })

  it('启动时读取已保存的主题', async () => {
    localStorage.setItem('caohe.theme.v1', 'dark')
    const theme = await loadThemeModule()
    expect(theme.getThemePreference()).toBe('dark')
    theme.setThemePreference('dark')
    expect(document.querySelector('meta[name="color-scheme"]')?.getAttribute('content')).toBe('dark')
  })

  it('localStorage 不可用时仍在内存与 meta 生效', async () => {
    const theme = await loadThemeModule()
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota exceeded')
    })
    theme.setThemePreference('dark')
    expect(theme.getThemePreference()).toBe('dark')
    expect(document.querySelector('meta[name="color-scheme"]')?.getAttribute('content')).toBe('dark')
    vi.restoreAllMocks()
  })

  it('订阅变更、响应跨标签页 storage 事件并在取消后停止通知', async () => {
    const theme = await loadThemeModule()
    const listener = vi.fn()
    const unsubscribe = theme.subscribeTheme(listener)

    theme.setThemePreference('light')
    expect(listener).toHaveBeenCalledTimes(1)

    window.dispatchEvent(new StorageEvent('storage', { key: 'unrelated', newValue: 'x' }))
    expect(listener).toHaveBeenCalledTimes(1)

    localStorage.setItem('caohe.theme.v1', 'dark')
    window.dispatchEvent(new StorageEvent('storage', { key: 'caohe.theme.v1', newValue: 'dark' }))
    expect(theme.getThemePreference()).toBe('dark')
    expect(listener).toHaveBeenCalledTimes(2)

    localStorage.removeItem('caohe.theme.v1')
    window.dispatchEvent(new StorageEvent('storage', { key: null }))
    expect(theme.getThemePreference()).toBe('system')
    expect(listener).toHaveBeenCalledTimes(3)

    unsubscribe()
    theme.setThemePreference('dark')
    expect(listener).toHaveBeenCalledTimes(3)
  })

  it('存在多个订阅者时取消单个订阅不影响其他订阅者', async () => {
    const theme = await loadThemeModule()
    const first = vi.fn()
    const second = vi.fn()
    const unsubscribeFirst = theme.subscribeTheme(first)
    const unsubscribeSecond = theme.subscribeTheme(second)

    unsubscribeFirst()
    theme.setThemePreference('light')
    expect(first).not.toHaveBeenCalled()
    expect(second).toHaveBeenCalledTimes(1)
    unsubscribeSecond()
  })

  it('meta 标签缺失时切换主题不报错', async () => {
    document.head.innerHTML = ''
    const theme = await loadThemeModule()
    expect(() => theme.setThemePreference('dark')).not.toThrow()
    expect(theme.getThemePreference()).toBe('dark')
  })
})