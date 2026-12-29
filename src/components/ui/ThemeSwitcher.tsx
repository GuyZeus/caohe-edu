import { useSyncExternalStore } from 'react'
import { Icon, type IconName } from '@/components/ui/Icon'
import { getThemePreference, setThemePreference, subscribeTheme, type ThemePreference } from '@/lib/theme'

const OPTIONS: ReadonlyArray<{ value: ThemePreference; label: string; hint: string; icon: IconName }> = [
  { value: 'system', label: '跟随系统', hint: '外观跟随设备设置', icon: 'monitor' },
  { value: 'light', label: '浅色', hint: '始终使用浅色外观', icon: 'sun' },
  { value: 'dark', label: '深色', hint: '始终使用深色外观', icon: 'moon' },
]

interface ThemeSwitcherProps {
  /** 置于深色底（如页脚、教务侧栏）时使用浅色描边 */
  tone?: 'light' | 'dark'
  className?: string
}

export function ThemeSwitcher({ tone = 'light', className }: ThemeSwitcherProps) {
  const theme = useSyncExternalStore(subscribeTheme, getThemePreference, () => 'system' as const)

  return (
    <div className={`theme-switcher theme-switcher--${tone}${className ? ` ${className}` : ''}`}>
      <span className="theme-switcher__label">外观</span>
      <div className="theme-switcher__options" role="group" aria-label="外观主题">
        {OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            className="theme-switcher__btn"
            aria-pressed={theme === option.value}
            aria-label={option.label}
            title={option.hint}
            onClick={() => setThemePreference(option.value)}
          >
            <Icon name={option.icon} size={14} />
            <span>{option.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}