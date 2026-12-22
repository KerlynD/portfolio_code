'use client'

import { useState } from 'react'

/** Shipped / Stack switch for one company box: sets `data-view` on the box. */
export default function XpTabs({ label }: { label: string }) {
  const [view, setView] = useState<'shipped' | 'stack'>('shipped')
  return (
    <span className="tabs" role="tablist" aria-label={`${label} view`}>
      {(
        [
          ['Shipped', 'shipped'],
          ['Stack', 'stack'],
        ] as const
      ).map(([t, v]) => (
        <button
          key={v}
          type="button"
          role="tab"
          className="tab"
          aria-selected={view === v}
          onClick={(e) => {
            setView(v)
            const box = e.currentTarget.closest<HTMLElement>('.xp')
            if (box) box.dataset.view = v
          }}
        >
          {t}
        </button>
      ))}
    </span>
  )
}
