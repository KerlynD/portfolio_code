/**
 * True when the browser may read an image back from a canvas: same-site paths, and
 * Vercel Blob (which answers with `Access-Control-Allow-Origin: *`). Other hosts are
 * shown as plain images instead of being redrawn.
 */
export function canvasSafe(src: string | null | undefined): src is string {
  if (!src) return false
  if (src.startsWith('/') && !src.startsWith('//')) return true
  return /^https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com\//i.test(src)
}
