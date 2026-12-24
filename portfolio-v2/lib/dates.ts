// The site's "today" is New York time, where Angel is, not the server's UTC.
const TZ = 'America/New_York'

/** Today as { y, m (1-12), d } in New York. */
export function today(): { y: number; m: number; d: number } {
  const [y, m, d] = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' })
    .format(new Date())
    .split('-')
    .map(Number)
  return { y, m, d }
}

/** "2026-12-21" → "2026.12.21" */
export const dotDate = (iso: string) => iso.slice(0, 10).replaceAll('-', '.')

const MM = ['JA', 'FE', 'MR', 'AP', 'MY', 'JN', 'JL', 'AG', 'SE', 'OC', 'NO', 'DC']
/** The spec-sheet date tag: "22.DC". */
export function dateTag(): string {
  const { m, d } = today()
  return `${String(d).padStart(2, '0')}.${MM[m - 1]}`
}

export const monthName = (y: number, m: number) =>
  new Date(Date.UTC(y, m - 1, 1)).toLocaleString('en', { month: 'long', timeZone: 'UTC' })
