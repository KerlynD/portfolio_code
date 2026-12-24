/**
 * One month as a small table. `marked` days (a post went up) are bold and underlined,
 * or ringed when `ring` is set; `circled` is today, ringed in blue.
 */
export default function MonthCalendar({ y, m, marked, circled, ring = false }: { y: number; m: number; marked: Set<number>; circled?: number; ring?: boolean }) {
  const first = new Date(Date.UTC(y, m - 1, 1)).getUTCDay()
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate()
  const cells: (number | null)[] = [...Array(first).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)]
  while (cells.length % 7) cells.push(null)
  const weeks = Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7))
  return (
    <table className="cal">
      <thead>
        <tr>
          {'SMTWTFS'.split('').map((d, i) => (
            <th key={i} scope="col">
              {d}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {weeks.map((w, i) => (
          <tr key={i}>
            {w.map((d, j) => (
              <td key={j} className={[d && (d === circled || (ring && marked.has(d))) ? 'today' : '', d && marked.has(d) ? 'post' : ''].filter(Boolean).join(' ') || undefined}>
                {d ?? ''}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
