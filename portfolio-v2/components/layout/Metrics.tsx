'use client'

import { useEffect, useState } from 'react'

/**
 * Real numbers for this page view: `load` and `ttfb` from the Navigation Timing API,
 * plus the git short-sha the server was built from.
 */
export default function Metrics({ build }: { build?: string }) {
  const [perf, setPerf] = useState<{ load: number; ttfb: number } | null>(null)

  useEffect(() => {
    const measure = () => {
      const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
      if (!nav) return
      if (!nav.loadEventEnd) {
        setTimeout(measure, 200)
        return
      }
      setPerf({ load: Math.round(nav.loadEventEnd), ttfb: Math.max(0, Math.round(nav.responseStart)) })
    }
    if (document.readyState === 'complete') setTimeout(measure, 0)
    else {
      const onLoad = () => setTimeout(measure, 0)
      window.addEventListener('load', onLoad, { once: true })
      return () => window.removeEventListener('load', onLoad)
    }
  }, [])

  return (
    <span className="mono metrics">
      <span>
        load {perf ? perf.load : '—'}ms · ttfb {perf ? perf.ttfb : '—'}ms
      </span>
      {build && <span>build {build}</span>}
    </span>
  )
}
