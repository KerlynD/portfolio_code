import type { SiteConfig } from './content'

// Bundled icons in /assets/skills (devicon, MIT; Snowflake from simple-icons, CC0).
const BUNDLED: Record<string, string> = {
  go: 'go',
  golang: 'go',
  python: 'python',
  java: 'java',
  typescript: 'typescript',
  'c++': 'cplusplus',
  kubernetes: 'kubernetes',
  aws: 'amazonwebservices',
  docker: 'docker',
  bazel: 'bazel',
  postgresql: 'postgresql',
  postgres: 'postgresql',
  mongodb: 'mongodb',
  sqlite: 'sqlite',
  snowflake: 'snowflake',
  git: 'git',
  'ci/cd': 'githubactions',
  'github actions': 'githubactions',
  datadog: 'datadog',
}

export type SkillIcons = Record<string, string>

export function skillIconOverrides(cfg: SiteConfig): SkillIcons {
  const v = (cfg as { skillIcons?: unknown }).skillIcons
  return v && typeof v === 'object' ? (v as SkillIcons) : {}
}

/** The bundled icon for a skill name, if there is one. */
export function bundledSkillIcon(name: string): string | null {
  const file = BUNDLED[name.trim().toLowerCase()]
  return file ? `/assets/skills/${file}.svg` : null
}

/** The icon a skill shows: an uploaded override first, then the bundled one, else none (the slot shows the name). */
export function skillIcon(name: string, overrides: SkillIcons): string | null {
  return overrides[name]?.trim() || bundledSkillIcon(name)
}
