/** The dark news bar under the top bar. Scrolls unless the visitor prefers reduced motion. */
export default function Ticker({ items }: { items: string[] }) {
  if (!items.length) return null
  const chars = items.reduce((n, s) => n + s.length, 0)
  const style = { '--tk-dur': `${Math.max(20, Math.round(chars * 0.28))}s` } as React.CSSProperties
  const run = (hidden: boolean) =>
    items.map((s, i) => (
      <span key={`${hidden ? 'b' : 'a'}${i}`} className={i === 0 ? 'hot' : undefined} aria-hidden={hidden || undefined}>
        {s}
      </span>
    ))
  return (
    <div className="ticker" aria-label="Latest">
      <b className="tk-mark" aria-hidden="true" />
      <div className="tk-view">
        <div className="tk-track" style={style}>
          {run(false)}
          {run(true)}
        </div>
      </div>
      <b className="tk-mark" aria-hidden="true" />
    </div>
  )
}
