'use client'

import { useEffect, useState } from 'react'

/** Kinds checkbox row on Writing: unticking a kind hides its `.wr[data-kind]` boxes. */
export default function KindFilter({ kinds }: { kinds: { kind: string; n: number }[] }) {
  const [on, setOn] = useState(() => kinds.filter((k) => k.n > 0).map((k) => k.kind))

  useEffect(() => {
    let shown = 0
    document.querySelectorAll<HTMLElement>('.wr[data-kind]').forEach((el) => {
      el.hidden = !on.includes(el.dataset.kind ?? '')
      if (!el.hidden) shown++
    })
    const none = document.getElementById('wr-none')
    if (none) none.hidden = shown > 0 || document.querySelectorAll('.wr[data-kind]').length === 0
  }, [on])

  return (
    <form aria-label="Filter by kind" onSubmit={(e) => e.preventDefault()}>
      <fieldset className="checks">
        <legend>Kinds</legend>
        {kinds.map(({ kind, n }) => (
          <label key={kind} className={n ? undefined : 'off'}>
            <input
              type="checkbox"
              disabled={!n}
              checked={on.includes(kind)}
              onChange={(e) => setOn((cur) => (e.target.checked ? [...cur, kind] : cur.filter((x) => x !== kind)))}
            />
            {kind} <span className="n">{String(n).padStart(2, '0')}</span>
          </label>
        ))}
      </fieldset>
      {kinds.some((k) => !k.n) && <p className="checks-foot">Greyed-out kinds show up here once they exist.</p>}
    </form>
  )
}
