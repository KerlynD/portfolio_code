'use client'

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { canvasSafe } from '@/lib/cutup/cors'

type Skill = { name: string; icon: string | null; color: string | null }
export type SkillGroup = { name: string; skills: Skill[] }

const short = (g: string) => (g.toLowerCase() === 'infrastructure' ? 'Infra' : g)
const pad = (n: number) => String(n).padStart(2, '0')

/** The main colour of an image: the most common saturated hue, averaged. Null if it has none. */
async function mainColor(src: string): Promise<string | null> {
  const img = new Image()
  img.crossOrigin = 'anonymous'
  img.src = src
  await img.decode()
  const N = 32
  const cv = document.createElement('canvas')
  cv.width = cv.height = N
  const g = cv.getContext('2d', { willReadFrequently: true })
  if (!g) return null
  g.drawImage(img, 0, 0, N, N)
  const d = g.getImageData(0, 0, N, N).data
  const buckets = Array.from({ length: 12 }, () => ({ n: 0, r: 0, g: 0, b: 0 }))
  for (let i = 0; i < d.length; i += 4) {
    const [r, gr, b, a] = [d[i], d[i + 1], d[i + 2], d[i + 3]]
    const max = Math.max(r, gr, b), min = Math.min(r, gr, b)
    if (a < 128 || max - min < 40 || max < 40) continue
    const h = max === r ? ((gr - b) / (max - min) + 6) % 6 : max === gr ? (b - r) / (max - min) + 2 : (r - gr) / (max - min) + 4
    const k = buckets[Math.floor(h * 2) % 12]
    k.n++
    k.r += r
    k.g += gr
    k.b += b
  }
  const top = buckets.reduce((x, y) => (y.n > x.n ? y : x))
  if (!top.n) return null
  const hex = (v: number) => Math.round(v / top.n).toString(16).padStart(2, '0')
  return `#${hex(top.r)}${hex(top.g)}${hex(top.b)}`
}

function Slot({ skill, k }: { skill: Skill; k: number }) {
  const [read, setRead] = useState<string | null>(null)
  useEffect(() => {
    if (skill.color || !canvasSafe(skill.icon)) return
    let live = true
    mainColor(skill.icon)
      .then((c) => live && setRead(c))
      .catch(() => {})
    return () => {
      live = false
    }
  }, [skill.icon, skill.color])
  const color = skill.color ?? read
  return (
    <div className="slot" title={skill.name} style={color ? ({ '--bar-c': color } as CSSProperties) : undefined}>
      <small>{pad(k + 1)}</small>
      {skill.icon ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={skill.icon} alt={skill.name} width={34} height={34} loading="lazy" />
      ) : (
        <b className="slot-txt">{skill.name}</b>
      )}
      {skill.icon && <span className="slot-n">{skill.name}</span>}
    </div>
  )
}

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
            <Slot key={s.name} skill={s} k={k} />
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
