const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']

type Part = { month: number | null; year: number | null; open: boolean }

function part(s: string): Part {
  const t = s.trim().toLowerCase()
  if (/^(present|now|current|today)$/.test(t)) return { month: null, year: null, open: true }
  const m = MONTHS.findIndex((x) => t.includes(x))
  const y = t.match(/(19|20)\d\d/)
  return { month: m >= 0 ? m + 1 : null, year: y ? Number(y[0]) : null, open: false }
}

const ym = (y: number, m: number) => `${y}-${String(m).padStart(2, '0')}`

/**
 * Read start/end months out of a free-text period such as "May - Aug 2026",
 * "Jun 2024 - Dec 2025", "Sep 2024 - Present" or "March 2027".
 * Months are `YYYY-MM`; `end` is null for an open or single-month period.
 */
export function parsePeriod(period: string): { start: string | null; end: string | null } {
  const [a, b] = period.split(/\s+[-–—]\s+|\s*[–—]\s*|\s+to\s+|-(?=\s*[a-z])/i)
  const s = part(a ?? '')
  const e = b ? part(b) : null
  if (!s.month && !s.year) return { start: null, end: null }
  let sy = s.year ?? e?.year ?? null
  if (sy && !s.year && e?.month && s.month && s.month > e.month) sy -= 1
  const start = sy ? ym(sy, s.month ?? 1) : null
  let end: string | null = null
  if (e && !e.open && (e.year || sy)) end = ym(e.year ?? sy!, e.month ?? 12)
  return { start, end }
}

/** "2026-05" → "2026.05" */
export const dotted = (month: string) => month.replace('-', '.')
