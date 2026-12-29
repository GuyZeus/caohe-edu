import { useCallback, useEffect, useRef } from 'react'
import type { GalleryItem } from '@/data/campus'
import { useFocusTrap } from '@/hooks/useFocusTrap'
import { useLightDismiss } from '@/hooks/useLightDismiss'
import { Icon } from './Icon'
import { ResponsiveImage } from './ResponsiveImage'

interface LightboxProps {
  items: GalleryItem[]
  /** 当前展示的图片下标；null 表示关闭 */
  index: number | null
  onClose: () => void
  onNavigate: (nextIndex: number) => void
}

/** 校园风光灯箱：原生 <dialog> + showModal，支持 Esc / 点击遮罩关闭、左右方向键切换 */
export function Lightbox({ items, index, onClose, onNavigate }: LightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  useLightDismiss(dialogRef)
  const isOpen = index !== null
  useFocusTrap(dialogRef, isOpen)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    dialog.setAttribute('closedby', 'any')
    if (isOpen && !dialog.open) dialog.showModal()
    if (!isOpen && dialog.open) dialog.close()
  }, [isOpen])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    const handleNativeClose = () => onClose()
    dialog.addEventListener('close', handleNativeClose)
    return () => dialog.removeEventListener('close', handleNativeClose)
  }, [onClose])

  const step = useCallback(
    (delta: number) => {
      if (index === null) return
      onNavigate((index + delta + items.length) % items.length)
    },
    [index, items.length, onNavigate],
  )

  const item = index !== null ? items[index] : null

  return (
    <dialog
      ref={dialogRef}
      className="lightbox on-dark"
      aria-labelledby="lightbox-title"
      onKeyDown={(event) => {
        if (event.key === 'ArrowRight') {
          event.preventDefault()
          step(1)
        } else if (event.key === 'ArrowLeft') {
          event.preventDefault()
          step(-1)
        }
      }}
    >
      {item && index !== null ? (
        <figure className="lightbox__figure">
          <button type="button" className="lightbox__close" onClick={onClose} aria-label="关闭图片查看" autoFocus>
            <Icon name="close" size={22} />
          </button>
          <ResponsiveImage
            className="lightbox__img"
            src={item.src}
            alt={`${item.title}：${item.caption}`}
            sizes="(max-width: 1100px) 100vw, 1088px"
          />
          <figcaption className="lightbox__caption">
            <div className="lightbox__text">
              <h2 id="lightbox-title" className="lightbox__title">
                {item.title}
              </h2>
              <p className="lightbox__desc">{item.caption}</p>
              <p className="lightbox__loc">
                {item.location} · {String(index + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
              </p>
            </div>
            <div className="lightbox__nav">
              <button type="button" className="lightbox__btn" onClick={() => step(-1)} aria-label="上一张">
                <Icon name="chevronLeft" size={22} />
              </button>
              <button type="button" className="lightbox__btn" onClick={() => step(1)} aria-label="下一张">
                <Icon name="chevronRight" size={22} />
              </button>
            </div>
          </figcaption>
        </figure>
      ) : null}
    </dialog>
  )
}