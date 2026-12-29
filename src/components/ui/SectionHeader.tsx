import type { ReactNode } from 'react'

interface SectionHeaderProps {
  eyebrow?: string
  title: string
  desc?: string
  action?: ReactNode
  /** 标题的语义级别，默认 h2 */
  as?: 'h2' | 'h3'
  id?: string
}

export function SectionHeader({ eyebrow, title, desc, action, as: Heading = 'h2', id }: SectionHeaderProps) {
  return (
    <div className="section-head">
      <div className="section-head__main">
        {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
        <Heading className="section-head__title" id={id}>
          {title}
        </Heading>
        {desc ? <p className="section-head__desc">{desc}</p> : null}
      </div>
      {action ? <div className="section-head__action">{action}</div> : null}
    </div>
  )
}