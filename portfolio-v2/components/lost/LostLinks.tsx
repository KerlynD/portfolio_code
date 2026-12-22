import Link from 'next/link'

const LINKS = [
  { title: 'Writing', href: '/writing', desc: 'notes, write-ups & reviews' },
  { title: 'Projects', href: '/projects', desc: 'things I built (some won)' },
  { title: 'Home', href: '/', desc: 'start over from the top' },
]

/** Three ways out of a dead end. */
export default function LostLinks() {
  return (
    <nav className="lost-links" aria-label="Try one of these">
      {LINKS.map((l) => (
        <Link key={l.href} href={l.href}>
          <b>{l.title}</b>
          <span>{l.desc}</span>
        </Link>
      ))}
    </nav>
  )
}
