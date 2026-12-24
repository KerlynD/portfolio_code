import Link from 'next/link'
import type { ReactNode } from 'react'
import DitherImg from '@/components/cutup/DitherImg'

/** A wide white box: dithered thumbnail on the left, tabs + kind + title on the right. */
export default function FeatureBox({
  href,
  image,
  imageText,
  palette,
  fit,
  kind,
  sub,
  title,
  titleText,
  tabs,
  eager,
  children,
}: {
  href: string
  image: string | null
  imageText: string
  palette: [string, string]
  fit?: 'cover' | 'contain'
  kind: string
  sub: string
  title: ReactNode
  /** Plain title, to pick the size. */
  titleText: string
  tabs: { label: string; href: string }[]
  eager?: boolean
  children?: ReactNode
}) {
  return (
    <article className="feat">
      <Link className="feat-img" href={href} tabIndex={-1} aria-hidden="true">
        <DitherImg src={image} text={imageText} dark={palette[0]} light={palette[1]} fit={fit} eager={eager} />
      </Link>
      <div className="feat-txt">
        <div className="feat-top">
          <span className="tabs">
            {tabs.map((t) => (
              <Link key={t.label} className="tab" href={t.href}>
                {t.label}
              </Link>
            ))}
          </span>
          <span className="feat-kind">{kind}</span>
        </div>
        {sub && <p className="feat-sub">{sub}</p>}
        <h3 className={`feat-title${titleText.length > 22 ? ' long' : ''}`}>
          <Link href={href}>{title}</Link>
        </h3>
        {children}
      </div>
    </article>
  )
}
