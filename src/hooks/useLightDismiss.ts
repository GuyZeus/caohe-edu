import { useEffect, type RefObject } from 'react'

/**
 * 为 <dialog> 提供“点击遮罩关闭”的兜底。
 * 支持 closedBy="any" 的浏览器由原生处理；不支持时用指针事件模拟。
 */
export function useLightDismiss(ref: RefObject<HTMLDialogElement | null>) {
  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if ('closedBy' in HTMLDialogElement.prototype) return

    let downOnBackdrop = false
    const handleDown = (event: PointerEvent) => {
      downOnBackdrop = event.target === dialog
    }
    const handleUp = (event: PointerEvent) => {
      if (downOnBackdrop && event.target === dialog && dialog.open) dialog.close()
      downOnBackdrop = false
    }
    dialog.addEventListener('pointerdown', handleDown)
    dialog.addEventListener('pointerup', handleUp)
    return () => {
      dialog.removeEventListener('pointerdown', handleDown)
      dialog.removeEventListener('pointerup', handleUp)
    }
  }, [ref])
}