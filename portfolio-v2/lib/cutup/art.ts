import { canvasSafe, fontFamily, loadImage, meanLuminance, rows, type Painter } from './paint'

/** What shows through a stencil word. Plain data, so a server page can choose it. */
export type StencilArt =
  | { kind: 'ledger'; text: string }
  | { kind: 'notes'; text: string }
  | { kind: 'collage'; images: string[] }
  | { kind: 'mascot'; src: string }
  /** Home hero: an image placed so its focus point (0..1 of its size) sits at the middle. */
  | { kind: 'photo'; src: string; focusX: number; focusY: number; zoom: number }

const settle = (srcs: string[]) => Promise.all(srcs.filter(canvasSafe).map((s) => loadImage(s).catch(() => null)))

export async function painterFor(art: StencilArt): Promise<Painter> {
  const type = fontFamily('--font-courier', 'Courier Prime')
  switch (art.kind) {
    // e.g. WORK: company names typed on a ledger
    case 'ledger':
      return (g, W, H, dpr) => {
        const gr = g.createLinearGradient(0, 0, W, H)
        gr.addColorStop(0, '#f1eee8')
        gr.addColorStop(1, '#8d8a86')
        g.fillStyle = gr
        g.fillRect(0, 0, W, H)
        rows(g, { text: art.text, x: -20 * dpr, y: H * 0.08, w: W + 40 * dpr, h: H, size: Math.round(H * 0.085), lead: 1.35, family: type, color: '#d0874f', rot: -0.035, shift: 140 * dpr })
      }
    // e.g. NOTES: post text over highlighter strokes
    case 'notes':
      return (g, W, H, dpr) => {
        g.fillStyle = '#f3f0ea'
        g.fillRect(0, 0, W, H)
        g.fillStyle = '#e7a36d'
        for (const [x, y, w] of [[0.05, 0.24, 0.3], [0.45, 0.5, 0.4], [0.2, 0.72, 0.34], [0.62, 0.12, 0.3]]) {
          g.save()
          g.translate(W * x, H * y)
          g.rotate(-0.03)
          g.fillRect(0, 0, W * w, H * 0.1)
          g.restore()
        }
        rows(g, { text: art.text, y: H * 0.06, w: W, h: H, size: Math.round(H * 0.062), lead: 1.45, family: type, color: '#5d606b', shift: 210 * dpr })
      }
    // e.g. BUILDS: a collage of project screenshots
    case 'collage': {
      const imgs = (await settle(art.images)).filter((i): i is HTMLImageElement => !!i)
      const lum = imgs.map((i) => meanLuminance(i))
      return (g, W, H) => {
        g.fillStyle = '#efece6'
        g.fillRect(0, 0, W, H)
        const cw = W / 4.2
        imgs.forEach((im, i) => {
          const x = ((i % 4) * W) / 4 - W * 0.02 + (i % 8 > 3 ? W / 8 : 0), y = i % 8 > 3 ? H * 0.48 : -H * 0.02
          const h = H * 0.56, w = Math.min(cw * 1.1, (h * im.naturalWidth) / im.naturalHeight)
          g.save()
          g.translate(x + w / 2, y + h / 2)
          g.rotate((((i * 37) % 9) - 4) / 100)
          g.filter = lum[i] < 0.42 ? 'invert(1) grayscale(.6) brightness(1.1)' : 'grayscale(.4) brightness(1.08) contrast(1.1)'
          g.drawImage(im, -w / 2, -h / 2, w, h)
          g.restore()
        })
        g.filter = 'none'
        g.fillStyle = 'rgba(214,140,80,.55)'
        g.fillRect(W * 0.38, H * 0.3, W * 0.2, H * 0.2)
      }
    }
    case 'photo': {
      const [im] = await settle([art.src])
      if (!im) throw new Error(`can't read ${art.src} into a canvas`)
      return (g, W, H, dpr) => {
        const { w, h, x, y } = placePhoto(im.naturalWidth, im.naturalHeight, W, H, art)
        g.filter = `blur(${(0.7 * dpr).toFixed(2)}px)`
        g.drawImage(im, x, y, w, h)
        g.filter = 'none'
      }
    }
    // e.g. 404: three mascots
    case 'mascot': {
      const [im] = await settle([art.src])
      return (g, W, H) => {
        g.fillStyle = '#efece6'
        g.fillRect(0, 0, W, H)
        if (im) {
          const side = H * 1.5
          ;[0.02, 0.36, 0.7].forEach((x, i) => {
            g.save()
            g.translate(W * x + side * 0.25, H * 0.55)
            g.rotate((i - 1) * 0.12)
            g.filter = 'grayscale(1) brightness(1.15) contrast(1.2)'
            g.drawImage(im, -side * 0.25, -side * 0.5, side, side)
            g.restore()
          })
          g.filter = 'none'
        }
        g.fillStyle = 'rgba(214,140,80,.6)'
        g.fillRect(0, H * 0.82, W, H * 0.1)
      }
    }
  }
}

/**
 * Where the hero image lands in a W×H box: zoom 1 covers the box, below 1 it shrinks
 * (the margin halftones as plain cobalt), and the focus point sits at the centre.
 */
export function placePhoto(iw: number, ih: number, W: number, H: number, o: { focusX: number; focusY: number; zoom: number }) {
  const s = Math.max(W / iw, H / ih) * o.zoom
  return { s, w: iw * s, h: ih * s, x: W / 2 - o.focusX * iw * s, y: H / 2 - o.focusY * ih * s }
}
