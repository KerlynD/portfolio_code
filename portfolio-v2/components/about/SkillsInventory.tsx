'use client'

import { useRef, useState, type KeyboardEvent } from 'react'

export type SkillGroup = { name: string; skills: { name: string; icon: string | null }[] }

const short = (g: string) => (g.toLowerCase() === 'infrastructure' ? 'Infra' : g)
const pad = (n: number) => String(n).padStart(2, '0')

/** Skills as an inventory: icon slots on the left, the group menu on the right. */
export default function SkillsInventory({ groups }: { groups: SkillGroup[] }) {
  const [on, setOn] = useState(0)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  if (!groups.length) return null
  const cur = groups[Math.min(on, groups.length - 1)]

  function onKey(e: KeyboardEvent, i: number) {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]
    if (!step) return
    e.preventDefault()
    const j = (i + step + groups.length) % groups.length
    setOn(j)
    tabs.current[j]?.focus()
  }

  return (
    <div className="inv">
      <div className="inv-pane" role="tabpanel" aria-labelledby={`inv-${on}`}>
        <p>
          {cur.name} · {cur.skills.length}
        </p>
        <div className="slots">
          {cur.skills.map((s, k) => (
            <div className="slot" key={s.name} title={s.name}>
              <small>{pad(k + 1)}</small>
              {s.icon ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={s.icon} alt={s.name} width={34} height={34} loading="lazy" />
              ) : (
                <b className="slot-txt">{s.name}</b>
              )}
              {s.icon && <span className="slot-n">{s.name}</span>}
            </div>
          ))}
        </div>
      </div>
      <div className="inv-menu" role="tablist" aria-label="Skills">
        <p className="inv-h">Skills</p>
        {groups.map((g, i) => (
          <button
            key={g.name}
            ref={(el) => {
              tabs.current[i] = el
            }}
            id={`inv-${i}`}
            type="button"
            role="tab"
            aria-selected={i === on}
            tabIndex={i === on ? 0 : -1}
            onClick={() => setOn(i)}
            onKeyDown={(e) => onKey(e, i)}
          >
            {short(g.name)}
            <span>{pad(g.skills.length)}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
