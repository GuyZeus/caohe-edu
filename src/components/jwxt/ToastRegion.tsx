import { useEffect } from 'react'
import { Icon } from '@/components/ui/Icon'
import { useJwxt } from '@/hooks/useJwxt'

const KIND_ICON = {
  success: 'check',
  error: 'alert',
  info: 'info',
} as const

/** 教务系统全局轻提示（aria-live 区域，4.2 秒后自动消失） */
export function ToastRegion() {
  const { notice, dismissNotice } = useJwxt()

  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => dismissNotice(), 4200)
    return () => window.clearTimeout(timer)
  }, [notice, dismissNotice])

  return (
    <div className="jw-toast-region" role="status" aria-live="polite" aria-atomic="true">
      {notice ? (
        <div key={notice.id} className={`jw-toast jw-toast--${notice.kind}`}>
          <Icon name={KIND_ICON[notice.kind]} size={18} />
          <p>{notice.text}</p>
          <button type="button" onClick={dismissNotice} aria-label="关闭提示">
            <Icon name="close" size={16} />
          </button>
        </div>
      ) : null}
    </div>
  )
}