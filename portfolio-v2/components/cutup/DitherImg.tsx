'use client'

import { useEffect, useRef, useState } from 'react'
import { dither, fontFamily, meanLuminance, rows } from '@/lib/cutup/paint'
import { canvasSafe } from '@/lib/cutup/cors'
import { usePlainImages } from './PlainImages'

/**
 * An image reduced to two colours (1-bit Atkinson dither). The plain image is in the
 * HTML, so it shows before JS and wherever the canvas can't read it. With no `src`,
 * `text` is typed across the box and dithered instead. An image listed in config
 * `plainImages` is shown as is.
 */
export default function DitherImg({
  src,
  text = '',
  alt = '',
  dark,
  light,
  px = 2,
  contrast = 1.6,
  bias,
  fit = 'cover',
  redact = false,
  eager = false,
  className = '',
}: {
  src?: string | null
  text?: string
  alt?: string
  dark: string
  light: string
  px?: number
  contrast?: number
  /** Brightness shift before thresholding; by default it evens out dark and light images. */
  bias?: number
  fit?: 'cover' | 'contain'
  /** Black bars over the result, for confidential work. */
  redact?: boolean
  eager?: boolean
  className?: string
}) {
  const wrap = useRef<HTMLSpanElement>(null)
  const img = useRef<HTMLImageElement>(null)
  const cv = useRef<HTMLCanvasElement>(null)
  const [drawn, setDrawn] = useState(false)
  const readable = canvasSafe(src)
  const plainSet = usePlainImages()
  const plain = !!src && plainSet.has(src)

  useEffect(() => {
    if (plain || (src && !readable)) return
    let lastW = 0
    let lum: number | null = null
    const draw = () => {
      const el = img.current
      try {
        if (src) {
          if (!el || !el.complete || !el.naturalWidth) return
          lum ??= meanLuminance(el)
        }
        const auto = src && lum !== null ? (0.5 - lum) * 0.9 : 0
        dither(cv.current!, src ? el : null, {
          dark,
          light,
          px,
          contrast,
          bias: bias ?? auto,
          fit,
          bg: '#ffffff',
          after: (g, w, h) => {
            if (!src) rows(g, { text: text || alt || '·', x: 2, y: -2, w, h, size: Math.max(7, Math.round(h / 5)), lead: 1.25, family: fontFamily('--font-courier', 'Courier Prime'), color: dark, shift: 37 })
            if (redact) {
              g.fillStyle = dark
              for (let y = 8; y < h - 6; y += 13) g.fillRect(8 + (y % 3) * 6, y, w * (0.45 + ((y * 7) % 30) / 100), 7)
            }
          },
        })
        setDrawn(true)
      } catch (e) {
        console.warn('[dither] kept the plain image:', e)
      }
    }
    const el = img.current
    el?.addEventListener('load', draw)
    const ro = new ResizeObserver(([entry]) => {
      const w = Math.round(entry.contentRect.width)
      if (!w || w === lastW) return
      lastW = w
      draw()
    })
    ro.observe(wrap.current!)
    return () => {
      el?.removeEventListener('load', draw)
      ro.disconnect()
    }
  }, [src, readable, plain, text, alt, dark, light, px, contrast, bias, fit, redact])

  return (
    <span ref={wrap} className={`dither${plain ? ' plain' : drawn ? ' drawn' : ''} ${className}`.trim()}>
      {src && (
        // eslint-disable-next-line @next/next/no-img-element
        <img ref={img} src={src} alt={alt} crossOrigin={readable ? 'anonymous' : undefined} loading={eager ? undefined : 'lazy'} />
      )}
      <canvas ref={cv} aria-hidden="true" />
    </span>
  )
}
