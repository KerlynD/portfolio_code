'use client'

import { useEffect, useState, type ReactNode } from 'react'

export type TocItem = { id: string; level: number; label: ReactNode; n: string }

/** Numbered contents that highlight the section being read. */
export default function PostToc({ items }: { items: TocItem[] }) {
  const [on, setOn] = useState(items[0]?.id)

  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter((e): e is HTMLElement => !!e)
    if (!els.length) return
    const onScroll = () => {
      // the last heading above a line 30% down the screen
      const line = window.innerHeight * 0.3
      let cur = els[0].id
      for (const el of els) if (el.getBoundingClientRect().top <= line) cur = el.id
      setOn(cur)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [items])

  return (
    <ol>
      {items.map((i) => (
        <li key={i.id} className={`l${i.level}`}>
          <a href={`#${i.id}`} className={on === i.id ? 'on' : undefined} aria-current={on === i.id ? 'location' : undefined}>
            <span className="i">{i.n}</span>
            <span>{i.label}</span>
          </a>
        </li>
      ))}
    </ol>
  )
}
