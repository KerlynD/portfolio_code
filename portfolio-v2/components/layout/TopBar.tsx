import Link from 'next/link'
import DitherImg from '@/components/cutup/DitherImg'

export type PageKey = 'home' | 'experience' | 'projects' | 'writing' | 'about'

export const NAV: { key: PageKey; label: string; href: string }[] = [
  { key: 'home', label: 'Home', href: '/' },
  { key: 'experience', label: 'Experience', href: '/experience' },
  { key: 'projects', label: 'Projects', href: '/projects' },
  { key: 'writing', label: 'Writing', href: '/writing' },
  { key: 'about', label: 'About', href: '/about' },
]

/**
 * Logo + primary menu. No data reads, so the client error page can use it too.
 * The logo is the favicon, dithered; with no `icon` it falls back to the drawn A.
 */
export default function TopBar({ active, name, icon }: { active?: PageKey; name: string; icon?: string }) {
  return (
    <header className="topbar">
      <Link className={`logo${icon ? ' logo-icon' : ''}`} href="/" aria-label={`${name}, home`}>
        {icon ? (
          <>
            <DitherImg src={icon} dark="#2348dc" light="#ffffff" px={0.5} contrast={1.5} fit="contain" eager />
            <svg className="logo-halo" viewBox="0 0 24 8" aria-hidden="true">
              <ellipse cx="12" cy="4" rx="10" ry="2.6" />
            </svg>
          </>
        ) : (
          <svg viewBox="0 0 40 40" aria-hidden="true">
            <rect width="40" height="40" rx="7" />
            <ellipse className="halo" cx="20" cy="10" rx="9" ry="2.6" />
            <path d="M11 31 L20 13 L29 31 M14.6 24.5 H25.4" />
          </svg>
        )}
      </Link>
      <nav className="menu" aria-label="Primary">
        {NAV.map((n) => (
          <Link key={n.key} href={n.href} aria-current={active === n.key ? 'page' : undefined}>
            {n.label}
          </Link>
        ))}
      </nav>
    </header>
  )
}
