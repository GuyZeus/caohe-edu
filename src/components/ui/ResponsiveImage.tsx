import type { ImgHTMLAttributes } from 'react'
import { getImageAsset } from '@/data/images'

export interface ResponsiveImageProps
  extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'srcSet' | 'width' | 'height'> {
  /** 原始 JPG 地址（来自 @/data/images） */
  src: string
  /** 告诉浏览器图片在各断点下的展示宽度，用于从 srcset 中挑选最小的合适尺寸；默认 100vw */
  sizes?: string
  /** 一般无需传入：默认使用图片原始像素尺寸 */
  width?: number
  height?: number
}

/**
 * 响应式图片：<picture> 优先提供多尺寸 WebP，<img> 保留原始 JPG 兜底；
 * 并输出真实的 width / height，配合 CSS 固定宽高比避免布局偏移（CLS）。
 */
export function ResponsiveImage({
  src,
  sizes = '100vw',
  width,
  height,
  loading,
  decoding = 'async',
  ...rest
}: ResponsiveImageProps) {
  const asset = getImageAsset(src)

  if (!asset || asset.webp.length === 0) {
    return (
      <img
        src={src}
        width={width ?? asset?.width}
        height={height ?? asset?.height}
        loading={loading}
        decoding={decoding}
        {...rest}
      />
    )
  }

  const srcSet = asset.webp.map((item) => `${item.url} ${item.width}w`).join(', ')

  return (
    <picture>
      <source type="image/webp" srcSet={srcSet} sizes={sizes} />
      <img
        src={src}
        width={width ?? asset.width}
        height={height ?? asset.height}
        loading={loading}
        decoding={decoding}
        {...rest}
      />
    </picture>
  )
}