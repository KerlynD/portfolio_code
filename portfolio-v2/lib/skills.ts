import type { SiteConfig } from './content'

// Bundled icons in /assets/skills (devicon, MIT; Snowflake from simple-icons, CC0),
// each with the icon's main colour for the bar under its slot.
const ICONS: Record<string, [file: string, color: string]> = {
  go: ['go', '#00acd7'],
  python: ['python', '#3776ab'],
  java: ['java', '#ea2d2e'],
  typescript: ['typescript', '#007acc'],
  'c++': ['cplusplus', '#00599c'],
  kubernetes: ['kubernetes', '#326ce5'],
  aws: ['amazonwebservices', '#ff9900'],
  docker: ['docker', '#00acd3'],
  bazel: ['bazel', '#43a047'],
  postgresql: ['postgresql', '#336791'],
  mongodb: ['mongodb', '#4faa41'],
  sqlite: ['sqlite', '#0f7fcc'],
  snowflake: ['snowflake', '#29b5e8'],
  git: ['git', '#f34f29'],
  'ci/cd': ['githubactions', '#2088ff'],
  datadog: ['datadog', '#632ca6'],
}
const ALIASES: Record<string, string> = { golang: 'go', postgres: 'postgresql', 'github actions': 'ci/cd' }

function bundled(name: string): [string, string] | null {
  const key = name.trim().toLowerCase()
  return ICONS[ALIASES[key] ?? key] ?? null
}

export type SkillIcons = Record<string, string>

export function skillIconOverrides(cfg: SiteConfig): SkillIcons {
  const v = (cfg as { skillIcons?: unknown }).skillIcons
  return v && typeof v === 'object' ? (v as SkillIcons) : {}
}

/** The bundled icon for a skill name, if there is one. */
export function bundledSkillIcon(name: string): string | null {
  const b = bundled(name)
  return b ? `/assets/skills/${b[0]}.svg` : null
}

/**
 * The icon a skill shows: an uploaded override first, then the bundled one, else none (the slot
 * shows the name). `color` is known for bundled icons; an override's is read from the image in the browser.
 */
export function skillIcon(name: string, overrides: SkillIcons): { src: string | null; color: string | null } {
  const own = overrides[name]?.trim()
  if (own) return { src: own, color: null }
  const b = bundled(name)
  return b ? { src: `/assets/skills/${b[0]}.svg`, color: b[1] } : { src: null, color: null }
}
