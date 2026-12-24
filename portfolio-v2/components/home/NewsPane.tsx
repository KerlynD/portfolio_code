import Link from 'next/link'
import type { ReactNode } from 'react'
import type { CommunityView, ExperienceView, SiteConfig } from '@/lib/content'
import type { Post } from '@/lib/db/schema'
import { dotDate, today } from '@/lib/dates'
import { parsePeriod, dotted } from '@/lib/period'
import { getSiteUrl } from '@/lib/site'
import { nameParts } from '@/lib/format'

type Group = { key: string; label: string; items: ReactNode[] }

/**
 * "Site updates" in a little browser window, built from what's already on the site:
 * what's on now, each post, each role's start, and the communities.
 */
export default function NewsPane({
  cfg,
  posts,
  experiences,
  communities,
  mascot,
}: {
  cfg: SiteConfig
  posts: Post[]
  experiences: ExperienceView[]
  communities: CommunityView[]
  mascot: string
}) {
  const { first } = nameParts(cfg.name)
  const { y, m } = today()
  const nowMonth = `${y}-${String(m).padStart(2, '0')}`
  const groups = new Map<string, Group>()
  const add = (key: string, label: string, item: ReactNode) => {
    const g = groups.get(key) ?? { key, label, items: [] }
    g.items.push(item)
    groups.set(key, g)
  }

  add('9', 'NOW', (
    <>
      <b>Now :: </b>
      {[cfg.currentRole, cfg.currentlyReading && `reading ${cfg.currentlyReading}`, cfg.statusMessage].filter(Boolean).join(' · ')}
    </>
  ))
  posts.slice(0, 8).forEach((p) =>
    add(dotDate(p.postDate), dotDate(p.postDate), (
      <>
        <Link href={`/writing/${p.slug}`}>{p.title}</Link>
        {p.excerpt && `: ${p.excerpt}`}
      </>
    )),
  )
  experiences.forEach((e) => {
    const { start } = parsePeriod(e.period)
    if (!start) return
    const team = e.team.split('|')[0].trim()
    add(dotted(start), dotted(start), (
      <>
        {start > nowMonth ? 'Starting at ' : 'Started at '}
        <b>{e.company}</b> as {e.role}
        {team && `, ${team}`}.
      </>
    ))
  })
  communities.forEach((c) =>
    add('0', 'ALWAYS', (
      <>
        <b>{c.name}</b>: {c.description.split(/(?<=\.)\s/)[0]}
      </>
    )),
  )

  const sorted = [...groups.values()].sort((a, b) => (a.key < b.key ? 1 : -1))
  const host = getSiteUrl().replace(/^https?:\/\//, '').replace(/^www\./, '')

  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="mascot" src={mascot} alt="" width={104} height={104} />
      <div className="news">
        <div className="news-head" aria-hidden="true">
          <span className="lights">
            <i />
            <i />
            <i />
          </span>
          <span className="url">{host}/updates</span>
        </div>
        <div className="news-body" tabIndex={0} aria-label="Site updates">
          {sorted.map((g, gi) => (
            <div key={g.key}>
              {gi > 0 && <hr />}
              <h3>{g.label}</h3>
              {g.items.map((it, i) => (
                <p className="news-item" key={i}>
                  {it}
                  <span className="by">posted by {first}</span>
                </p>
              ))}
            </div>
          ))}
        </div>
      </div>
    </>
  )
}

