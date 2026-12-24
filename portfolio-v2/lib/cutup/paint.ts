/**
 * Canvas helpers for the Cut-Up look: 1-bit Atkinson dithering, the cobalt/peach
 * halftone screen, and a stretched word stencil with art showing through it.
 * Browser-only (they touch canvas and document.fonts); call them from effects.
 */

export type RGB = [number, number, number]

export const hex = (h: string): RGB => {
  const s = h.replace('#', '')
  const n = s.length === 3 ? s.split('').map((c) => c + c).join('') : s.padEnd(6, '0').slice(0, 6)
  return [parseInt(n.slice(0, 2), 16), parseInt(n.slice(2, 4), 16), parseInt(n.slice(4, 6), 16)]
}
const toHex = (c: RGB) => '#' + c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('')
const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]

function hueOf([r, g, b]: RGB): number {
  const R = r / 255, G = g / 255, B = b / 255
  const mx = Math.max(R, G, B), mn = Math.min(R, G, B), d = mx - mn
  if (!d) return 0
  const h = mx === R ? ((G - B) / d) % 6 : mx === G ? (B - R) / d + 2 : (R - G) / d + 4
  return (h * 60 + 360) % 360
}
function hsl(h: number, s: number, l: number): RGB {
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x]
  return [(r + m) * 255, (g + m) * 255, (b + m) * 255]
}

/** The six colours of the halftone, derived from a cool ink (background) and a warm ink (skin). */
export type Inks = { line: RGB; cool: RGB; coolDot: RGB; coolDeep: RGB; warm: RGB; warmDot: RGB }
export function deriveInks(cool = '#2348dc', warm = '#f8e2c8', line = '#121633'): Inks {
  const c = hex(cool), w = hex(warm), black: RGB = [0, 0, 0]
  return { line: hex(line), cool: c, coolDot: mix(c, black, 0.22), coolDeep: mix(c, black, 0.46), warm: w, warmDot: hsl(hueOf(w), 0.78, 0.57) }
}
export const DEFAULT_INKS = deriveInks()
export const inkHex = (c: RGB) => toHex(c)

export { canvasSafe } from './cors'

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((ok, no) => {
    const i = new Image()
    i.crossOrigin = 'anonymous'
    i.decoding = 'async'
    i.onload = () => ok(i)
    i.onerror = () => no(new Error(`image failed: ${src}`))
    i.src = src
  })
}

/** The real family name next/font gave a font, read from its CSS variable. */
export function fontFamily(cssVar: string, fallback: string): string {
  const v = getComputedStyle(document.documentElement).getPropertyValue(cssVar).trim()
  return v || fallback
}

const luma = (a: Uint8ClampedArray, i: number) => (0.299 * a[i * 4] + 0.587 * a[i * 4 + 1] + 0.114 * a[i * 4 + 2]) / 255

/** Mean luminance 0..1, so dark screenshots get lifted and light ones pressed. */
export function meanLuminance(img: CanvasImageSource): number {
  const c = document.createElement('canvas')
  c.width = c.height = 24
  const g = c.getContext('2d', { willReadFrequently: true })!
  // White under transparent pixels, as dither() paints them; otherwise they count as black.
  g.fillStyle = '#ffffff'
  g.fillRect(0, 0, 24, 24)
  g.drawImage(img, 0, 0, 24, 24)
  const d = g.getImageData(0, 0, 24, 24).data
  let s = 0
  for (let i = 0; i < 576; i++) s += luma(d, i)
  return s / 576
}

type Img = HTMLImageElement | HTMLCanvasElement
const dims = (img: Img) => [(img as HTMLImageElement).naturalWidth || img.width, (img as HTMLImageElement).naturalHeight || img.height]

export type DitherOptions = {
  dark: string
  light: string
  /** CSS px per dither pixel. */
  px?: number
  contrast?: number
  bias?: number
  fit?: 'cover' | 'contain'
  bg?: string
  after?: (g: CanvasRenderingContext2D, w: number, h: number) => void
}

/** Draw `img` into `cv` at low resolution and reduce it to two colours with Atkinson error diffusion. */
export function dither(cv: HTMLCanvasElement, img: Img | null, o: DitherOptions) {
  const px = o.px ?? 2
  const sw = Math.max(8, Math.round(cv.clientWidth / px)), sh = Math.max(8, Math.round(cv.clientHeight / px))
  cv.width = sw
  cv.height = sh
  const g = cv.getContext('2d', { willReadFrequently: true })!
  g.fillStyle = o.bg ?? '#ffffff'
  g.fillRect(0, 0, sw, sh)
  if (img) {
    const [iw, ih] = dims(img)
    if (o.fit === 'contain') {
      const k = Math.min(sw / iw, sh / ih), w = iw * k, h = ih * k
      g.drawImage(img, 0, 0, iw, ih, (sw - w) / 2, (sh - h) / 2, w, h)
    } else {
      let cx = 0, cy = 0, cw = iw, ch = ih
      const ar = sw / sh
      if (cw / ch > ar) { const nw = ch * ar; cx += (cw - nw) / 2; cw = nw } else { const nh = cw / ar; cy += (ch - nh) / 2; ch = nh }
      g.drawImage(img, cx, cy, cw, ch, 0, 0, sw, sh)
    }
  }
  const d = g.getImageData(0, 0, sw, sh), a = d.data, L = new Float32Array(sw * sh)
  const contrast = o.contrast ?? 1.3, bias = o.bias ?? 0
  for (let i = 0; i < sw * sh; i++) L[i] = (luma(a, i) - 0.5) * contrast + 0.5 + bias
  const D = hex(o.dark), Li = hex(o.light)
  const add = (x: number, y: number, e: number) => { if (x >= 0 && x < sw && y < sh) L[y * sw + x] += e }
  for (let y = 0; y < sh; y++) {
    for (let x = 0; x < sw; x++) {
      const i = y * sw + x, old = L[i], n = old < 0.5 ? 0 : 1, e = (old - n) / 8
      add(x + 1, y, e); add(x + 2, y, e); add(x - 1, y + 1, e); add(x, y + 1, e); add(x + 1, y + 1, e); add(x, y + 2, e)
      const c = n ? Li : D
      a[i * 4] = c[0]; a[i * 4 + 1] = c[1]; a[i * 4 + 2] = c[2]; a[i * 4 + 3] = 255
    }
  }
  g.putImageData(d, 0, 0)
  o.after?.(g, sw, sh)
}

/**
 * Turn whatever is painted on `g` into the cobalt/peach screen: ink for edges and
 * shadows, warm dots where the art is skin-toned, cool dots elsewhere.
 * `tone` lifts (+) or darkens (−) the art first.
 */
export function halftone(
  g: CanvasRenderingContext2D, W: number, H: number, dpr: number,
  { cell = 5.5, edgeK = 0.42, warmK = 0.12, tone = 0, inks = DEFAULT_INKS }: { cell?: number; edgeK?: number; warmK?: number; tone?: number; inks?: Inks } = {},
) {
  const id = g.getImageData(0, 0, W, H), a = id.data
  const L = new Float32Array(W * H), warm = new Float32Array(W * H)
  for (let i = 0; i < W * H; i++) {
    L[i] = Math.min(1, Math.max(0, luma(a, i) + tone))
    warm[i] = (a[i * 4] - a[i * 4 + 2]) / 255
  }
  const c = cell * dpr, k = Math.SQRT1_2
  const put = (i: number, col: RGB) => { a[i * 4] = col[0]; a[i * 4 + 1] = col[1]; a[i * 4 + 2] = col[2]; a[i * 4 + 3] = 255 }
  for (let y = 1; y < H - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const i = y * W + x
      const gx = L[i - W + 1] + 2 * L[i + 1] + L[i + W + 1] - L[i - W - 1] - 2 * L[i - 1] - L[i + W - 1]
      const gy = L[i + W - 1] + 2 * L[i + W] + L[i + W + 1] - L[i - W - 1] - 2 * L[i - W] - L[i - W + 1]
      const edge = Math.hypot(gx, gy)
      const u = ((x + y) * k) / c, v = ((x - y) * k) / c
      const dist = Math.hypot(u - Math.floor(u) - 0.5, v - Math.floor(v) - 0.5)
      const l = L[i]
      if (edge * dpr > edgeK || l < 0.19) put(i, inks.line)
      else if (warm[i] > warmK && l > 0.3 && l < 0.84) {
        const sh = Math.min(1, Math.max(0, (0.8 - l) / 0.42))
        put(i, dist < 0.5 * Math.sqrt(sh) ? inks.warmDot : inks.warm)
      } else if (l > 0.6) put(i, dist < 0.14 ? inks.coolDot : inks.cool)
      else {
        const sh = Math.min(1, Math.max(0, (0.6 - l) / 0.4))
        put(i, dist < 0.55 * Math.sqrt(sh) ? inks.coolDeep : inks.cool)
      }
    }
  }
  g.putImageData(id, 0, 0)
}

export type Letter = { ch: string; x0: number; x1: number }
export type Painter = (g: CanvasRenderingContext2D, W: number, H: number, dpr: number, letters: Letter[]) => void | Promise<void>

/**
 * A word in Unbounded 900, stretched to fill the canvas, with halftone art showing through it.
 * Throws if the art can't be read back (a tainted canvas); callers keep the solid word then.
 */
export async function stencil(
  cv: HTMLCanvasElement,
  { word, paint, halo = true, cell, tone, inks = DEFAULT_INKS, outline = '#121633', haloColor = '#e8843a' }: {
    word: string; paint: Painter; halo?: boolean; cell?: number; tone?: number; inks?: Inks; outline?: string; haloColor?: string
  },
  /** Return true to drop this draw (a newer one started), before the visible canvas is touched. */
  stale: () => boolean = () => false,
) {
  const family = fontFamily('--font-unbounded', 'Unbounded')
  await document.fonts.load(`900 100px ${family}`)
  const cssW = cv.clientWidth, cssH = cv.clientHeight
  if (!cssW || !cssH || !word) return null
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const W = Math.round(cssW * dpr), H = Math.round(cssH * dpr)
  const ctx = cv.getContext('2d')!
  const padTop = halo ? H * 0.14 : H * 0.03, padBot = H * 0.02
  const setFont = (size: number) => {
    ctx.font = `900 ${size}px ${family}`
    ;(ctx as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = `${(-8 * size) / 100}px`
  }
  setFont(100)
  const m = ctx.measureText(word)
  const size = (100 * (W - 4 * dpr)) / (m.actualBoundingBoxLeft + m.actualBoundingBoxRight)
  const cap = (m.actualBoundingBoxAscent * size) / 100
  const sy = (H - padTop - padBot) / cap
  const x0 = 2 * dpr + (m.actualBoundingBoxLeft * size) / 100
  setFont(size)
  const letters: Letter[] = []
  for (let i = 0; i < word.length; i++) {
    const a = ctx.measureText(word.slice(0, i)).width, b = ctx.measureText(word.slice(0, i + 1)).width
    letters.push({ ch: word[i], x0: x0 + a, x1: x0 + b })
  }

  const art = document.createElement('canvas')
  art.width = W
  art.height = H
  const g = art.getContext('2d', { willReadFrequently: true })!
  g.fillStyle = '#e4dfd6'
  g.fillRect(0, 0, W, H)
  await paint(g, W, H, dpr, letters)
  halftone(g, W, H, dpr, { cell, tone, inks })

  // Only touch the visible canvas once the art is ready, so a resize never flashes blank.
  if (stale()) return null
  cv.width = W
  cv.height = H
  const textPath = (fn: () => void) => {
    ctx.save()
    ctx.translate(x0, H - padBot)
    ctx.scale(1, sy)
    setFont(size)
    fn()
    ctx.restore()
  }
  ctx.clearRect(0, 0, W, H)
  textPath(() => ctx.fillText(word, 0, 0))
  ctx.globalCompositeOperation = 'source-in'
  ctx.drawImage(art, 0, 0)
  ctx.globalCompositeOperation = 'source-over'
  textPath(() => {
    ctx.lineWidth = (2.2 * dpr) / Math.sqrt(sy)
    ctx.strokeStyle = outline
    ctx.lineJoin = 'round'
    ctx.strokeText(word, 0, 0)
  })
  if (halo && letters[0]) {
    const L0 = letters[0], aw = L0.x1 - L0.x0
    ctx.strokeStyle = haloColor
    ctx.lineWidth = Math.max(2, 3.2 * dpr)
    ctx.beginPath()
    ctx.ellipse(L0.x0 + aw * 0.5, padTop * 0.62, aw * 0.28, padTop * 0.19, -0.12, 0, Math.PI * 2)
    ctx.stroke()
  }
  return { W, H, dpr, letters, padTop }
}

/** Fill a region with repeating rows of text (used as stencil art). */
export function rows(
  g: CanvasRenderingContext2D,
  { text, x = 0, y = 0, w, h, size, lead = 1.15, family, weight = 700, color, rot = 0, shift = 0 }: {
    text: string; x?: number; y?: number; w: number; h: number; size: number; lead?: number; family: string; weight?: number; color: string; rot?: number; shift?: number
  },
) {
  if (!text.trim()) return
  g.save()
  g.translate(x, y)
  g.rotate(rot)
  g.fillStyle = color
  g.font = `${weight} ${size}px ${family}`
  let line = 0
  for (let yy = size; yy < h + size; yy += size * lead) {
    const off = -((line * shift) % 600)
    let s = ''
    while (g.measureText(s).width < w - off + 40) s += text + '  '
    g.fillText(s, off, yy)
    line++
  }
  g.restore()
}
