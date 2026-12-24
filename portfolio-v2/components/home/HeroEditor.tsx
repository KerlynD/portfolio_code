'use client'

import { useEffect, useRef, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { updateConfig } from '@/lib/actions/config'
import type { HeroConfig } from '@/lib/content'
import { SITE_IMAGE_DEFAULTS, type SiteImages } from '@/lib/images'
import { canvasSafe } from '@/lib/cutup/cors'
import { placePhoto } from '@/lib/cutup/art'
import siteConfig from '@/data/siteConfig.json'
import ImageField from '@/components/admin/ImageField'
import Modal from '@/components/edit/Modal'
import { useEdit } from '@/components/edit/EditProvider'
import Stencil from '@/components/cutup/Stencil'

const DEFAULTS: HeroConfig = siteConfig.hero
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

/**
 * Edit the art inside the big word like a banner: swap the image, drag it to set the
 * focal point, zoom, shift the tone, pick the two inks. The preview is the real renderer.
 */
export default function HeroEditor({ hero, images }: { hero: HeroConfig; images: SiteImages }) {
  const [h, setH] = useState<HeroConfig>(hero)
  const [src, setSrc] = useState(images.heroArt)
  const [natural, setNatural] = useState<{ w: number; h: number } | null>(null)
  const [pending, start] = useTransition()
  const [err, setErr] = useState<string | null>(null)
  const router = useRouter()
  const { closeModal } = useEdit()
  const drag = useRef<{ x: number; y: number; fx: number; fy: number } | null>(null)
  const box = useRef<HTMLDivElement>(null)
  const shown = src || SITE_IMAGE_DEFAULTS.heroArt
  const readable = canvasSafe(shown)

  useEffect(() => {
    setNatural(null)
    const i = new Image()
    i.onload = () => setNatural({ w: i.naturalWidth, h: i.naturalHeight })
    i.src = shown
  }, [shown])

  const set = <K extends keyof HeroConfig>(k: K, v: HeroConfig[K]) => setH((p) => ({ ...p, [k]: v }))

  // Dragging moves the image under the word, like panning a banner.
  function onDown(e: React.PointerEvent) {
    if (!natural) return
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { x: e.clientX, y: e.clientY, fx: h.focusX, fy: h.focusY }
  }
  function onMove(e: React.PointerEvent) {
    const d = drag.current
    if (!d || !natural || !box.current) return
    const { s } = placePhoto(natural.w, natural.h, box.current.clientWidth, box.current.clientHeight, h)
    setH((p) => ({
      ...p,
      focusX: clamp(d.fx - (e.clientX - d.x) / (s * natural.w), 0, 1),
      focusY: clamp(d.fy - (e.clientY - d.y) / (s * natural.h), 0, 1),
    }))
  }
  function onUp() {
    drag.current = null
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setErr(null)
    const round = (n: number) => Math.round(n * 1000) / 1000
    const next = { ...h, word: h.word.trim().toUpperCase() || DEFAULTS.word, focusX: round(h.focusX), focusY: round(h.focusY) }
    start(async () => {
      try {
        await updateConfig({ hero: next, images: { ...images, heroArt: src } })
        router.refresh()
        closeModal()
      } catch {
        setErr('Save failed — are you still signed in?')
      }
    })
  }

  return (
    <Modal title="Hero art" wide>
      <form className="admin-form hero-editor" onSubmit={onSubmit}>
        <div
          ref={box}
          className="hero-preview"
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          title="Drag to move the image"
        >
          <Stencil
            word={h.word.trim().toUpperCase() || DEFAULTS.word}
            art={{ kind: 'photo', src: shown, focusX: h.focusX, focusY: h.focusY, zoom: h.zoom }}
            halo={h.halo}
            tone={h.tone}
            cool={h.cool}
            warm={h.warm}
            className="hero-word"
          />
          <span className="hp-focus" aria-hidden="true" />
        </div>
        <p className="hint">
          Drag the preview to move the image; the + marks the focal point.
          {!readable && ' This image is on a host that blocks canvas reads, so the word will stay solid. Upload it instead.'}
        </p>

        <ImageField label="Image (upload, or paste a URL; empty = the built-in art)" value={src} onChange={setSrc} />

        <div className="hero-controls">
          <div className="field">
            <label htmlFor="hero-word">Word</label>
            <input id="hero-word" value={h.word} maxLength={12} onChange={(e) => set('word', e.target.value)} />
          </div>
          <div className="field hero-inks">
            <label>Inks</label>
            <span>
              <input type="color" aria-label="Cool ink" value={h.cool} onChange={(e) => set('cool', e.target.value)} /> cool
            </span>
            <span>
              <input type="color" aria-label="Warm ink" value={h.warm} onChange={(e) => set('warm', e.target.value)} /> warm
            </span>
          </div>
          <div className="field">
            <label htmlFor="hero-zoom">Zoom · {h.zoom.toFixed(2)}×</label>
            <input id="hero-zoom" type="range" min={0.3} max={3} step={0.05} value={h.zoom} onChange={(e) => set('zoom', Number(e.target.value))} />
          </div>
          <div className="field">
            <label htmlFor="hero-tone">Tone · {h.tone > 0 ? '+' : ''}{h.tone.toFixed(2)}</label>
            <input id="hero-tone" type="range" min={-0.3} max={0.3} step={0.02} value={h.tone} onChange={(e) => set('tone', Number(e.target.value))} />
          </div>
          <label className="hero-check">
            <input type="checkbox" checked={h.halo} onChange={(e) => set('halo', e.target.checked)} /> Halo over the first letter
          </label>
        </div>

        {err && <div className="login-err">{err}</div>}
        <div className="admin-actions">
          <button className="btn" type="submit" disabled={pending}>
            {pending ? 'Saving…' : 'Save'}
          </button>
          <button className="btn ghost" type="button" onClick={() => setH({ ...DEFAULTS })}>
            Reset settings
          </button>
          <button className="btn ghost" type="button" onClick={closeModal}>
            Cancel
          </button>
        </div>
      </form>
    </Modal>
  )
}
