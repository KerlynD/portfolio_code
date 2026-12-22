import type { ReactNode } from 'react'
import type { PlateConfig } from '@/lib/content'
import type { SiteLink } from '@/lib/links'
import Metrics from './Metrics'

/** `**word**` → bold; everything else stays plain text. */
function bolded(text: string): ReactNode[] {
  return text.split(/\*\*(.+?)\*\*/g).map((part, i) => (i % 2 ? <b key={i}>{part}</b> : part))
}

/**
 * The black slanted plate at the bottom of every page. Purely presentational, so the
 * client error page can render it with bundled defaults.
 */
export default function FooterPlate({
  status,
  plate,
  links,
  name,
  location,
  build,
  wrapCopy = (n) => n,
  wrapLinks = (n) => n,
}: {
  status: string
  plate: PlateConfig
  links: SiteLink[]
  name: string
  location: string
  build?: string
  /** Hooks for the server wrapper to put edit affordances around parts of the plate. */
  wrapCopy?: (node: ReactNode) => ReactNode
  wrapLinks?: (node: ReactNode) => ReactNode
}) {
  return (
    <footer className="plate">
      <div className="shards" aria-hidden="true">
        <i />
        <i />
      </div>
      <div className="plate-body">
        <div className="pl-stat">
          <span className="dim">Status</span>
          <b>{status}</b>
        </div>
        {wrapCopy(
          <div className="pl-two">
            <div className="pl-stat">
              <span className="dim">Type</span>
              <b>{plate.type}</b>
              <span className="dim">{plate.element}</span>
            </div>
            <div className="pl-copy">
              <p className="pl-h">{plate.heading}</p>
              <p className="pl-micro">{bolded(plate.micro)}</p>
            </div>
          </div>,
        )}
        <div className="pl-sign">
          {wrapLinks(
            <p className="pl-links">
              {links.map((l) => (
                <a key={l.key} href={l.href} {...(l.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                  {l.label}
                </a>
              ))}
            </p>,
          )}
          <Metrics build={build} />
          <span>
            &copy; {new Date().getFullYear()} {name}
            {location && <> &middot; {location}</>}
          </span>
        </div>
      </div>
    </footer>
  )
}
