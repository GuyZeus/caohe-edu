import { AppLink } from './AppLink'

export interface Crumb {
  label: string
  to?: string
}

interface BreadcrumbProps {
  items: Crumb[]
  /** 位于深色底图之上时使用 true（默认） */
  onDark?: boolean
}

export function Breadcrumb({ items, onDark = true }: BreadcrumbProps) {
  return (
    <nav className={onDark ? 'breadcrumb' : 'breadcrumb breadcrumb--light'} aria-label="面包屑">
      <ol>
        {items.map((item, index) => {
          const isLast = index === items.length - 1
          return (
            <li key={`${item.label}-${index}`}>
              {item.to && !isLast ? (
                <AppLink to={item.to}>{item.label}</AppLink>
              ) : (
                <span aria-current={isLast ? 'page' : undefined}>{item.label}</span>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}