import { cache } from 'react'
import { asc } from 'drizzle-orm'
import { db } from './db'
import { cachedRead } from './db/cache'
import { experiences, projects, communities, config } from './db/schema'
import experiencesJson from '@/data/experiences.json'
import projectsJson from '@/data/projects.json'
import communitiesJson from '@/data/communities.json'
import siteConfigJson from '@/data/siteConfig.json'
import { parsePeriod } from './period'
import { today } from './dates'

export type SiteConfig = typeof siteConfigJson

/** Content-slot config for the home "Now" featured card. */
export type NowSlotSource = 'latestRole' | 'latestPost' | 'custom'
export type NowSlot = {
  source: NowSlotSource
  title: string
  subtitle: string
  body: string
  image: string
}
export const DEFAULT_NOW_SLOT: NowSlot = {
  source: 'latestRole',
  title: '',
  subtitle: '',
  body: '',
  image: '',
}

/** Read the `now` slot from config, filled out with defaults. */
export function getNowSlot(cfg: SiteConfig): NowSlot {
  const slots = (cfg as unknown as { slots?: { now?: Partial<NowSlot> } }).slots
  return { ...DEFAULT_NOW_SLOT, ...(slots?.now ?? {}) }
}

/** Copy on the black footer plate. `micro` may wrap words in **…** to bold them. */
export type PlateConfig = SiteConfig['plate']

export function getPlate(cfg: SiteConfig): PlateConfig {
  return { ...siteConfigJson.plate, ...(cfg.plate ?? {}) }
}

/** Ticker items: live ones from the profile fields, then the editable `ticker` list. */
export function getTickerItems(cfg: SiteConfig): string[] {
  const live = [
    cfg.currentRole && `now :: ${cfg.currentRole}`,
    cfg.statusMessage,
    cfg.currentlyReading && `reading :: ${cfg.currentlyReading}`,
  ]
  const extra = Array.isArray(cfg.ticker) ? cfg.ticker : []
  return [...live, ...extra].map((s) => String(s ?? '').trim()).filter(Boolean)
}

/** The location without emoji, for one-line labels. */
export function plainLocation(cfg: SiteConfig): string {
  return cfg.location.replace(/[^\x00-\x7F]/g, '').trim()
}

// The JSON fallbacks are applied outside these reads, so a DB failure is never cached.
const readConfig = cachedRead('config', () => db.select().from(config))
const readExperiences = cachedRead('experiences', () =>
  db.select().from(experiences).orderBy(asc(experiences.sort)),
)
const readProjects = cachedRead('projects', () => db.select().from(projects).orderBy(asc(projects.sort)))
const readCommunities = cachedRead('communities', () =>
  db.select().from(communities).orderBy(asc(communities.sort)),
)

/**
 * Site config, merged: DB `config` rows (edited in the admin) win over the
 * bundled JSON defaults key-by-key, so nothing is ever missing.
 */
export const getSiteConfig = cache(async (): Promise<SiteConfig> => {
  const base = { ...(siteConfigJson as SiteConfig) } as Record<string, unknown>
  try {
    const rows = await readConfig()
    for (const r of rows) {
      try {
        base[r.key] = JSON.parse(r.value)
      } catch {
        base[r.key] = r.value
      }
    }
  } catch (e) {
    console.error('[content] getSiteConfig fell back to JSON:', e)
  }
  return base as SiteConfig
})

/**
 * Normalized shapes used by the public pages, independent of the source
 * (DB when available, bundled JSON as a fallback so the site never crashes).
 * `id` is the stable string key (ext_id in the DB, `id` in the JSON).
 */
export type ExperienceView = {
  id: string
  company: string
  role: string
  team: string
  period: string
  description: string
  logo: string | null
  logoFallback: string
  logoBackground: string | null
  tags: string[]
  highlights: string[]
  responsibilities: string[]
  current: boolean
  /** Short company name; `company` when not set. */
  shortName: string
  /** YYYY-MM, from the columns or else read from `period`. */
  start: string | null
  end: string | null
  /** next = starts after this month; now = current or this month is inside it. */
  status: 'now' | 'next' | 'past'
}

type RoleTimes = Pick<ExperienceView, 'shortName' | 'start' | 'end' | 'status'>

/** Fill in short name, months and status for one role. */
function roleTimes(
  e: { company: string; period: string; current: boolean; startMonth?: string | null; endMonth?: string | null; shortName?: string | null },
  nowMonth: string,
): RoleTimes {
  const parsed = parsePeriod(e.period)
  const start = e.startMonth || parsed.start
  const end = e.endMonth || (e.startMonth ? null : parsed.end)
  const status = start && start > nowMonth ? 'next' : e.current || (start && start <= nowMonth && (!end || end >= nowMonth)) ? 'now' : 'past'
  return { shortName: e.shortName?.trim() || e.company, start, end, status }
}

/** Roles at one company (a promotion adds a role), newest first. */
export type ExperienceGroup = {
  key: string
  company: string
  roles: ExperienceView[]
}

/**
 * Group roles by company name (case and spacing ignored). Input is already in
 * sort order, so each group lands where its newest (first) role sorts.
 */
export function groupExperiences(items: ExperienceView[]): ExperienceGroup[] {
  const groups = new Map<string, ExperienceGroup>()
  for (const e of items) {
    const key = e.company.toLowerCase().replace(/\s+/g, ' ').trim()
    const group = groups.get(key)
    if (group) group.roles.push(e)
    else groups.set(key, { key, company: e.company, roles: [e] })
  }
  return [...groups.values()]
}

export type ProjectView = {
  id: string
  name: string
  shortDescription: string
  description: string
  tags: string[]
  image: string | null
  links: Record<string, string>
  confidential: boolean
  hackathon: string | null
}

export const getExperiences = cache(async (): Promise<ExperienceView[]> => {
  const { y, m } = today()
  const nowMonth = `${y}-${String(m).padStart(2, '0')}`
  try {
    const rows = await readExperiences()
    if (rows.length) {
      return rows.map((e) => ({
        id: e.extId,
        company: e.company,
        role: e.role,
        team: e.team,
        period: e.period,
        description: e.description,
        logo: e.logo,
        logoFallback: e.logoFallback,
        logoBackground: e.logoBackground,
        tags: e.tags,
        highlights: e.highlights,
        responsibilities: e.responsibilities,
        current: e.current,
        ...roleTimes(e, nowMonth),
      }))
    }
  } catch (e) {
    console.error('[content] getExperiences fell back to JSON:', e)
  }
  return (experiencesJson as Record<string, unknown>[]).map((e) => ({
    id: e.id as string,
    company: e.company as string,
    role: e.role as string,
    team: (e.team as string) ?? '',
    period: (e.period as string) ?? '',
    description: (e.description as string) ?? '',
    logo: (e.logo as string) ?? null,
    logoFallback: (e.logoFallback as string) ?? '',
    logoBackground: (e.logoBackground as string) ?? null,
    tags: (e.tags as string[]) ?? [],
    highlights: (e.highlights as string[]) ?? [],
    responsibilities: (e.responsibilities as string[]) ?? [],
    current: e.id === 'google',
    ...roleTimes({ company: e.company as string, period: (e.period as string) ?? '', current: e.id === 'google' }, nowMonth),
  }))
})

export type CommunityView = {
  id: string
  name: string
  icon: string | null
  description: string
}

export const getCommunities = cache(async (): Promise<CommunityView[]> => {
  try {
    const rows = await readCommunities()
    if (rows.length) {
      return rows.map((c) => ({
        id: c.extId,
        name: c.name,
        icon: c.icon,
        description: c.description,
      }))
    }
  } catch (e) {
    console.error('[content] getCommunities fell back to JSON:', e)
  }
  return (communitiesJson as Record<string, unknown>[]).map((c) => ({
    id: c.id as string,
    name: c.name as string,
    icon: (c.icon as string) ?? null,
    description: (c.description as string) ?? '',
  }))
})

export const getProjects = cache(async (): Promise<ProjectView[]> => {
  try {
    const rows = await readProjects()
    if (rows.length) {
      return rows.map((p) => ({
        id: p.extId,
        name: p.name,
        shortDescription: p.shortDescription,
        description: p.description,
        tags: p.tags,
        image: p.image,
        links: p.links,
        confidential: p.confidential,
        hackathon: p.hackathon,
      }))
    }
  } catch (e) {
    console.error('[content] getProjects fell back to JSON:', e)
  }
  return (projectsJson as Record<string, unknown>[]).map((p) => ({
    id: p.id as string,
    name: p.name as string,
    shortDescription: (p.shortDescription as string) ?? '',
    description: (p.description as string) ?? '',
    tags: (p.tags as string[]) ?? [],
    image: (p.image as string) ?? null,
    links: (p.links as Record<string, string>) ?? {},
    confidential: Boolean(p.confidential),
    hackathon: (p.hackathon as string) ?? null,
  }))
})

/** Settings for the art inside the big word on Home (the image itself is `images.heroArt`). */
export type HeroConfig = SiteConfig['hero']
export const HERO_DEFAULTS: HeroConfig = siteConfigJson.hero

export function getHero(cfg: SiteConfig): HeroConfig {
  const h = { ...HERO_DEFAULTS, ...(cfg.hero ?? {}) }
  const num = (v: unknown, d: number, lo: number, hi: number) => {
    const n = Number(v)
    return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : d
  }
  return {
    word: String(h.word || HERO_DEFAULTS.word).toUpperCase().slice(0, 12),
    focusX: num(h.focusX, HERO_DEFAULTS.focusX, 0, 1),
    focusY: num(h.focusY, HERO_DEFAULTS.focusY, 0, 1),
    zoom: num(h.zoom, HERO_DEFAULTS.zoom, 0.3, 4),
    tone: num(h.tone, HERO_DEFAULTS.tone, -0.4, 0.4),
    cool: /^#[0-9a-f]{6}$/i.test(h.cool) ? h.cool : HERO_DEFAULTS.cool,
    warm: /^#[0-9a-f]{6}$/i.test(h.warm) ? h.warm : HERO_DEFAULTS.warm,
    halo: h.halo !== false,
  }
}

/** Copy for each page's header (stencil word, title, subtitle, a short note). */
export type PageKey = keyof SiteConfig['pages']
export type PageCopy = { word?: string; title: string; subtitle: string; note: string }

export function getPageCopy(cfg: SiteConfig, key: PageKey): PageCopy {
  const defaults = siteConfigJson.pages[key] as PageCopy
  const set = ((cfg.pages ?? {}) as Record<string, Partial<PageCopy>>)[key] ?? {}
  return { ...defaults, ...set }
}
