import type { ReactNode } from 'react'
import { ResponsiveImage } from './ResponsiveImage'
import { Breadcrumb, type Crumb } from './Breadcrumb'

interface PageHeroProps {
  eyebrow?: string
  title: string
  desc?: string
  /** 背景图（装饰性，已加暗色渐变遮罩） */
  image?: string
  crumbs?: Crumb[]
  meta?: ReactNode
  children?: ReactNode
}

/** 内页统一页头：深青底图 + 面包屑 + 眉题 + 标题 + 描述 */
export function PageHero({ eyebrow, title, desc, image, crumbs, meta, children }: PageHeroProps) {
  return (
    <section className="page-hero on-dark">
      {image ? (
        <ResponsiveImage className="page-hero__bg" src={image} alt="" sizes="100vw" fetchPriority="high" />
      ) : null}
      <div className="container page-hero__inner">
        {crumbs ? <Breadcrumb items={crumbs} /> : null}
        {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
        <h1 className="page-hero__title">{title}</h1>
        {desc ? <p className="page-hero__desc">{desc}</p> : null}
        {meta ? <div className="page-hero__meta">{meta}</div> : null}
        {children}
      </div>
    </section>
  )
}