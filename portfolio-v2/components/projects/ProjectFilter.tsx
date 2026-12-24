'use client'

import { useEffect, useState } from 'react'

export type TechGroup = { label: string; ids: string[] }

/**
 * The checkbox row. Ticking groups shows only cards that match any of them; the cards
 * are server-rendered, so this just sets `hidden` on them.
 */
export default function ProjectFilter({ groups, all }: { groups: TechGroup[]; all: string[] }) {
  const [on, setOn] = useState<string[]>([])
  const show = on.length ? new Set(groups.filter((g) => on.includes(g.label)).flatMap((g) => g.ids)) : new Set(all)

  useEffect(() => {
    for (const id of all) {
      const el = document.getElementById(`pj-${id}`)
      if (el) el.hidden = !show.has(id)
    }
    const empty = document.getElementById('pj-empty')
    if (empty) empty.hidden = show.size > 0
  })

  return (
    <form aria-label="Filter projects by tech" onSubmit={(e) => e.preventDefault()}>
      <fieldset className="checks">
        <legend>Filter by tech</legend>
        {groups.map((g) => (
          <label key={g.label}>
            <input
              type="checkbox"
              checked={on.includes(g.label)}
              onChange={(e) => setOn((cur) => (e.target.checked ? [...cur, g.label] : cur.filter((x) => x !== g.label)))}
            />
            {g.label} <span className="n">{String(g.ids.length).padStart(2, '0')}</span>
          </label>
        ))}
      </fieldset>
      <p className="checks-foot" aria-live="polite">
        showing {show.size} of {all.length}
        {on.length > 0 && (
          <>
            {' · '}
            <button type="button" onClick={() => setOn([])}>
              show all
            </button>
          </>
        )}
      </p>
    </form>
  )
}
