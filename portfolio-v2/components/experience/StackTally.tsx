import type { ExperienceView } from '@/lib/content'

const ALIAS: Record<string, string> = { golang: 'Go' }

/** The most-used tags across roles, with a bar each. */
export default function StackTally({ roles, limit = 9 }: { roles: ExperienceView[]; limit?: number }) {
  const counts = new Map<string, number>()
  for (const r of roles)
    for (const t of new Set(r.tags.map((x) => ALIAS[x.toLowerCase()] ?? x))) counts.set(t, (counts.get(t) ?? 0) + 1)
  const top = [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, limit)
  if (!top.length) return null
  const max = top[0][1]
  return (
    <dl className="stack-list">
      {top.map(([t, n]) => (
        <div key={t}>
          <dt>
            <i style={{ width: `${(n / max) * 90}px` }} />
            {t}
          </dt>
          <dd>×{n}</dd>
        </div>
      ))}
    </dl>
  )
}
