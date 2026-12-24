/** Site-wide images editable from the admin toolbar, stored under the `images` config key. */
export type SiteImages = {
  profile: string
  favicon: string
  /** The alien that peeks over boxes, fills the 404 word and sits on the 88×31 button. */
  mascot: string
  /** The art inside the big stencil word on Home. */
  heroArt: string
  /** The picture by "Work In Progress" in the Home spec sheet. */
  wip: string
}

/** Bundled fallbacks, used when a key is unset or the DB is unreachable. */
export const SITE_IMAGE_DEFAULTS: SiteImages = {
  profile: '/assets/profile/profile.jpg',
  favicon: '/assets/profile/me-if-alien.png',
  mascot: '/assets/profile/me-if-alien.png',
  heroArt: '/assets/profile/momonosuke.jpg',
  wip: '/assets/profile/angel-on-computer.png',
}

/** Read `images` from config; an empty or missing entry falls back to the bundled file. */
export function getSiteImages(cfg: unknown): SiteImages {
  // `headerBackground` was the old masthead photo; an upload there carries over to the hero.
  const set = (cfg as { images?: Partial<SiteImages> & { headerBackground?: string } }).images ?? {}
  return {
    profile: set.profile || SITE_IMAGE_DEFAULTS.profile,
    favicon: set.favicon || SITE_IMAGE_DEFAULTS.favicon,
    mascot: set.mascot || SITE_IMAGE_DEFAULTS.mascot,
    heroArt: set.heroArt || set.headerBackground || SITE_IMAGE_DEFAULTS.heroArt,
    wip: set.wip || SITE_IMAGE_DEFAULTS.wip,
  }
}

/** True for a local path or URL, as opposed to an icon keyword like `trophy`. */
export function isImageSrc(v: string | null | undefined): v is string {
  return !!v && /^(\/|https?:\/\/)/.test(v)
}
