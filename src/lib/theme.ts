/**
 * 三态主题（亮 / 暗 / 跟随系统）的持久化与状态订阅。
 * 通过更新 <meta name="color-scheme"> 驱动 CSS light-dark()，
 * 与 index.html 中的防闪烁内联脚本共用同一个 localStorage 键。
 */

export type ThemePreference = 'system' | 'light' | 'dark'

export const THEME_STORAGE_KEY = 'caohe.theme.v1'

const VALID_THEMES: ReadonlySet<string> = new Set(['system', 'light', 'dark'])

function normalizeTheme(value: string | null): ThemePreference {
  return value === 'light' || value === 'dark' ? value : 'system'
}

function readStoredTheme(): ThemePreference {
  try {
    return normalizeTheme(localStorage.getItem(THEME_STORAGE_KEY))
  } catch {
    return 'system'
  }
}

function syncMeta(preference: ThemePreference) {
  if (typeof document === 'undefined') return
  const meta = document.querySelector('meta[name="color-scheme"]')
  if (meta) meta.setAttribute('content', preference === 'system' ? 'light dark' : preference)
}

let current: ThemePreference = readStoredTheme()
const listeners = new Set<() => void>()
let storageBound = false

function notify() {
  listeners.forEach((listener) => listener())
}

function handleStorage(event: StorageEvent) {
  if (event.key !== THEME_STORAGE_KEY && event.key !== null) return
  current = readStoredTheme()
  syncMeta(current)
  notify()
}

export function getThemePreference(): ThemePreference {
  return current
}

export function setThemePreference(preference: ThemePreference) {
  current = VALID_THEMES.has(preference) ? preference : 'system'
  try {
    if (current === 'system') localStorage.removeItem(THEME_STORAGE_KEY)
    else localStorage.setItem(THEME_STORAGE_KEY, current)
  } catch {
    /* 隐私模式或禁用存储时仅本次会话生效 */
  }
  syncMeta(current)
  notify()
}

export function subscribeTheme(listener: () => void): () => void {
  listeners.add(listener)
  if (!storageBound && typeof window !== 'undefined') {
    window.addEventListener('storage', handleStorage)
    storageBound = true
  }
  return () => {
    listeners.delete(listener)
    if (listeners.size === 0 && storageBound && typeof window !== 'undefined') {
      window.removeEventListener('storage', handleStorage)
      storageBound = false
    }
  }
}