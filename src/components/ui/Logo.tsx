import { cn } from '@/lib/format'

interface LogoProps {
  size?: number
  className?: string
  /** 装饰性使用时可关闭 aria-label；默认作为图片向读屏暴露“漕河大学校徽” */
  title?: string
}

/**
 * 漕河大学校徽（原创 SVG）：
 * 深青圆环 + 鎏金细线，内为初升的太阳、展开的书页与漕河水波，底部镌刻建校年份 1952。
 */
export function Logo({ size = 48, className, title = '漕河大学校徽' }: LogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={cn('logo-mark', className)}
      role={title ? 'img' : undefined}
      aria-label={title || undefined}
      aria-hidden={title ? undefined : true}
    >
      <circle cx="32" cy="32" r="31" fill="#114a59" />
      <circle cx="32" cy="32" r="26.5" fill="#f7f4ee" />
      <circle cx="32" cy="32" r="26.5" fill="none" stroke="#c7a05a" strokeWidth="1" />
      <circle cx="32" cy="22.6" r="4.6" fill="#c7a05a" />
      <path
        d="M20 30.6c4-2.6 8-2.6 12 0 4-2.6 8-2.6 12 0"
        fill="none"
        stroke="#114a59"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M15.5 37.4c3.6-2.8 7.2-2.8 10.8 0s7.2 2.8 10.8 0 7.2-2.8 10.8 0"
        fill="none"
        stroke="#185f71"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M17.5 43.2c3.2-2.4 6.4-2.4 9.6 0s6.4 2.4 9.6 0 6.4-2.4 9.6 0"
        fill="none"
        stroke="#3292a4"
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity="0.85"
      />
      <text
        x="32"
        y="52.4"
        textAnchor="middle"
        fontSize="6.2"
        fontWeight="700"
        letterSpacing="0.5"
        fill="#114a59"
        fontFamily="Georgia, 'Times New Roman', serif"
      >
        1952
      </text>
    </svg>
  )
}