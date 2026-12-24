'use client'

import { useEffect, useRef, useState } from 'react'
import { stencil } from '@/lib/cutup/paint'
import { painterFor, type StencilArt } from '@/lib/cutup/art'

/** The word as flat type, sent from the server so there's no empty space before the canvas draws. */
export function SolidWord({ word, halo }: { word: string; halo: boolean }) {
  const top = halo ? 42 : 9
  const base = 294
  return (
    <svg className="stencil-solid" viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden="true">
      <text
        x="4"
        y={base}
        textLength="992"
        lengthAdjust="spacingAndGlyphs"
        fontSize={(base - top) / 0.72}
        fill="var(--blue)"
        stroke="#121633"
        strokeWidth="2"
        vectorEffect="non-scaling-stroke"
      >
        {word}
      </text>
    </svg>
  )
}

/**
 * A big stretched word with halftone art showing through it. Redraws when its width
 * changes; if the art can't be drawn (e.g. a tainted canvas) the solid word stays.
 */
export default function Stencil({
  word,
  art,
  halo = true,
  className = '',
}: {
  word: string
  art: StencilArt
  halo?: boolean
  className?: string
}) {
  const wrap = useRef<HTMLDivElement>(null)
  const cv = useRef<HTMLCanvasElement>(null)
  const [drawn, setDrawn] = useState(false)
  const artKey = JSON.stringify(art)

  useEffect(() => {
    let gen = 0
    let lastW = 0
    let timer: ReturnType<typeof setTimeout> | undefined
    const draw = async () => {
      const mine = ++gen
      try {
        const paint = await painterFor(JSON.parse(artKey) as StencilArt)
        const done = await stencil(cv.current!, { word, paint, halo }, () => mine !== gen)
        if (done && mine === gen) setDrawn(true)
      } catch (e) {
        console.warn('[stencil] kept the solid word:', e)
      }
    }
    const ro = new ResizeObserver(([entry]) => {
      const w = Math.round(entry.contentRect.width)
      if (!w || w === lastW) return
      const first = !lastW
      lastW = w
      clearTimeout(timer)
      if (first) draw()
      else timer = setTimeout(draw, 180)
    })
    ro.observe(wrap.current!)
    return () => {
      gen = -1
      ro.disconnect()
      clearTimeout(timer)
    }
  }, [word, artKey, halo])

  return (
    <div ref={wrap} className={`stencil${drawn ? ' drawn' : ''} ${className}`.trim()} aria-hidden="true">
      <SolidWord word={word} halo={halo} />
      <canvas ref={cv} />
    </div>
  )
}
