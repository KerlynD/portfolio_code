'use client'

import { useEffect, useState } from 'react'

/** The totals strip, plus how long this page has been open. */
export default function Totals({ lead, items }: { lead: string; items: [string, number][] }) {
  const [up, setUp] = useState<number | null>(null)
  useEffect(() => {
    const t0 = performance.now()
    const tick = () => setUp(Math.floor((performance.now() - t0) / 1000))
    tick()
    const id = setInterval(() => !document.hidden && tick(), 1000)
    return () => clearInterval(id)
  }, [])
  const mmss = up === null ? '--:--' : `${String(Math.floor(up / 60)).padStart(2, '0')}:${String(up % 60).padStart(2, '0')}`
  return (
    <div className="box totals">
      <span className="lead">{lead}</span>
      {items.map(([k, n]) => (
        <span key={k}>
          {k}: {n}
        </span>
      ))}
      <span>Online: {mmss}</span>
    </div>
  )
}
