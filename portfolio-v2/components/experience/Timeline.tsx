import type { ExperienceView } from '@/lib/content'
import { today } from '@/lib/dates'

const W = 360
const ROW = 30
const TOP = 22
const toYears = (ym: string) => Number(ym.slice(0, 4)) + (Number(ym.slice(5, 7)) - 1) / 12
const shortRole = (r: string) => r.replace('Software Engineer', 'SWE').replace(/^Technical\s+/, '')

/** One row per role, bars by real months, a dashed line at today. Rows link to their company box. */
export default function Timeline({ roles, anchor }: { roles: ExperienceView[]; anchor: (e: ExperienceView) => string }) {
  const dated = roles.filter((r) => r.start)
  if (!dated.length) return null
  const { y, m } = today()
  const now = y + (m - 1) / 12
  const t0 = Math.floor(Math.min(...dated.map((r) => toYears(r.start!))))
  const last = Math.max(now, ...dated.map((r) => (r.end ? toYears(r.end) + 1 / 12 : toYears(r.start!) + 0.32)))
  const t1 = Math.floor(last) + (last % 1 > 0.5 ? 1 : 0.5)
  const X = (t: number) => 4 + ((t - t0) / (t1 - t0)) * (W - 8)
  const H = TOP + dated.length * ROW + 8
  const years = Array.from({ length: Math.floor(t1) - t0 + 1 }, (_, i) => t0 + i)

  return (
    <svg className="tl-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Timeline of roles by date">
      {years.map((yr) => (
        <g key={yr}>
          <line className="grid" x1={X(yr)} x2={X(yr)} y1={14} y2={H} />
          <text className="yr" x={X(yr) + 2} y={11}>
            &apos;{String(yr).slice(2)}
          </text>
        </g>
      ))}
      <line className="now" x1={X(now)} x2={X(now)} y1={14} y2={H} />
      <text className="now-t" x={X(now) - 3} y={H - 2} textAnchor="end">
        TODAY
      </text>
      {dated.map((r, i) => {
        const yy = TOP + i * ROW
        const s = toYears(r.start!)
        const e = r.end ? toYears(r.end) + 1 / 12 : r.status === 'now' ? Math.max(now, s + 1 / 12) : Math.min(t1, s + 0.32)
        // Labels run right from the bar's start; past the middle they end at the bar's end instead.
        const flip = X(s) > W * 0.55
        return (
          <a key={r.id} href={`#${anchor(r)}`}>
            <title>{`${r.company}, ${r.role} (${r.period})`}</title>
            <rect className={`bar${r.status === 'now' ? ' hot' : r.status === 'next' ? ' next' : ''}`} x={X(s)} y={yy + 15} width={Math.max(4, X(e) - X(s))} height={8} />
            <text className="lbl" x={flip ? Math.min(W, X(e)) : X(s)} y={yy + 11} textAnchor={flip ? 'end' : 'start'}>
              {r.shortName}
              <tspan className="sub" dx={6}>
                {shortRole(r.role)}
              </tspan>
            </text>
          </a>
        )
      })}
    </svg>
  )
}
