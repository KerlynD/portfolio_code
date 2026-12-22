import type { SiteConfig } from './content'

export type LinkKey = keyof SiteConfig['links']

const ORDER: { key: LinkKey; label: string }[] = [
  { key: 'github', label: 'GitHub' },
  { key: 'linkedin', label: 'LinkedIn' },
  { key: 'resume', label: 'Résumé' },
  { key: 'email', label: 'Email' },
]

export type SiteLink = { key: LinkKey; label: string; href: string; external: boolean }

/** The profile links in display order, skipping empty ones. */
export function siteLinks(links: SiteConfig['links']): SiteLink[] {
  return ORDER.filter(({ key }) => links[key]).map(({ key, label }) => ({
    key,
    label,
    href: links[key],
    external: /^https?:/.test(links[key]),
  }))
}

/** Fields for the Links editor popover. */
export function linkFields(links: SiteConfig['links']) {
  return ORDER.map(({ key, label }) => ({ key, label: `${label} URL`, value: links[key] ?? '' }))
}
