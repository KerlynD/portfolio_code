/** Small helpers for post lists: section names, plain text, the A./B. letters. */

/** The top-level section titles of a markdown body (## if there are any, else #). */
export function sectionTitles(body: string): string[] {
  const noCode = body.replace(/```[\s\S]*?```/g, '')
  const h2 = [...noCode.matchAll(/^##\s+(.+?)\s*#*$/gm)].map((m) => m[1])
  return h2.length ? h2 : [...noCode.matchAll(/^#\s+(.+?)\s*#*$/gm)].map((m) => m[1])
}

/** Markdown → rough plain text, for the NOTES stencil art. */
export function plainBody(body: string): string {
  return body
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)|<[^>]+>/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/:[a-z0-9_+-]+:/gi, ' ')
    .replace(/[#>*_`~|-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/** 0 → "A", 25 → "Z", 26 → "AA". */
export function letter(i: number): string {
  let s = ''
  for (let n = i; n >= 0; n = Math.floor(n / 26) - 1) s = String.fromCharCode(65 + (n % 26)) + s
  return s
}
