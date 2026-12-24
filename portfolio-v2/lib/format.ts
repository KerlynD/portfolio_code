/** Small text helpers shared by server and client components. */

/** "HopHacks 2024 Winner: Bloomberg Track" → { event: "HopHacks 2024", track: "Bloomberg Track" } */
export function parseWin(hackathon: string): { event: string; track: string } {
  const [event, ...rest] = hackathon.split(':')
  return { event: event.replace(/\s*winner\s*$/i, '').trim(), track: rest.join(':').trim() }
}

/** The company out of "Software Engineer Intern at Google". */
export const companyOf = (role: string) => role.split(/\s+at\s+/i).pop()?.trim() || role

/** First and last word of the public name: "Angel", "Difo". */
export function nameParts(fullName: string): { first: string; last: string } {
  const w = fullName.trim().split(/\s+/)
  return { first: w.length > 1 ? w[w.length - 2] : w[0], last: w[w.length - 1] }
}

/** The two-colour pairs dithered images cycle through (canvas can't read CSS tokens). */
export const DITHER_PAIRS: [string, string][] = [
  ['#1b1c20', '#e8843a'],
  ['#0f1c5c', '#9fb3ff'],
  ['#2c3d14', '#b5d46a'],
  ['#13257f', '#f6dcc0'],
  ['#1b1c20', '#f7e35c'],
  ['#2c2d33', '#d7d7d3'],
]

export const stars = (n: number | null | undefined) => (n ? '★'.repeat(n) + '☆'.repeat(Math.max(0, 5 - n)) : '')

/** The tech filter on Projects: a label and which tags count for it. */
export const TECH_GROUPS: { label: string; match: (t: string) => boolean }[] = [
  { label: 'Go', match: (t) => /^go(lang)?$/i.test(t) },
  { label: 'Python', match: (t) => /python/i.test(t) },
  { label: 'TypeScript', match: (t) => /typescript/i.test(t) },
  { label: 'React / Node', match: (t) => /react|node/i.test(t) },
  { label: 'AWS / Cloud', match: (t) => /aws|cloud/i.test(t) },
  { label: 'Datadog', match: (t) => /datadog/i.test(t) },
]

/** Up to two initials, for an image slot with no image. */
export function initials(name: string): string {
  return name
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}
