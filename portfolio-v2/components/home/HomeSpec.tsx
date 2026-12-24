import Link from 'next/link'
import type { SiteConfig, ProjectView } from '@/lib/content'
import type { Post } from '@/lib/db/schema'
import { dateTag, monthName, today } from '@/lib/dates'
import Editable from '@/components/edit/Editable'
import ConfigFieldEditor from '@/components/edit/ConfigFieldEditor'
import MonthCalendar from '@/components/cutup/MonthCalendar'
import { companyOf, parseWin } from '@/lib/format'
import { getSiteImages } from '@/lib/images'
import BrandText from '@/components/cutup/BrandText'

/** The spec sheet under the hero: name, profile facts, what's on now, and this month's calendar. */
export default function HomeSpec({ cfg, posts, projects }: { cfg: SiteConfig; posts: Post[]; projects: ProjectView[] }) {
  const { y, m, d } = today()
  const marked = new Set(posts.filter((p) => p.postDate.startsWith(`${y}-${String(m).padStart(2, '0')}`)).map((p) => Number(p.postDate.slice(8, 10))))
  const last = cfg.name.trim().split(/\s+/).pop()
  const yy = cfg.graduationYear.slice(-2)
  const location = cfg.location.replace(/[^\x00-\x7F]/g, '').trim()
  const wins = projects.filter((p) => p.hackathon).map((p) => parseWin(p.hackathon!).event)

  return (
    <section className="spec" aria-label="Profile">
      <div className="strip" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </div>
      <aside className="sticky cal-note" aria-label="Calendar">
        <p className="cal-h">
          {monthName(y, m)} {y}
        </p>
        <MonthCalendar y={y} m={m} marked={marked} circled={d} />
        <p className="cal-f">
          <Link href="/writing">View full archive</Link>
        </p>
      </aside>

      <Editable
        label="Name & title"
        editor={
          <ConfigFieldEditor
            fields={[
              { key: 'name', label: 'Full name (only About shows all of it)', value: cfg.name },
              { key: 'title', label: 'Title', value: cfg.title },
            ]}
          />
        }
      >
        <div className="spec-a">
          <p className="spec-name">
            {last} <span>//</span>
          </p>
          <p className="spec-title">
            <span className="idx">01</span> {cfg.title}
          </p>
          <div className="spec-stat">
            <span className="big">
              {yy}
              <sup>&prime;</sup>
            </span>
            <span className="cap">
              class of &apos;{yy}
              <br />
              {cfg.school}
              <br />
              {location}
            </span>
          </div>
        </div>
      </Editable>

      <Editable
        label="Profile"
        editor={
          <ConfigFieldEditor
            fields={[
              { key: 'focus', label: 'Focus', value: cfg.focus },
              { key: 'graduationYear', label: 'Graduation year', value: cfg.graduationYear },
              { key: 'school', label: 'School', value: cfg.school },
              { key: 'location', label: 'Based', value: cfg.location },
              { key: 'building', label: 'Work in progress', value: cfg.building },
            ]}
          />
        }
      >
        <div className="spec-b">
          <span className="tag mono">{dateTag()}</span>
          <dl className="kv">
            <dt>Focus</dt>
            <dd>{cfg.focus}</dd>
            <dt>Estimation</dt>
            <dd>
              {cfg.graduationYear} <span className="dim">//</span> {cfg.school}
            </dd>
            <dt>Based</dt>
            <dd>{location}</dd>
          </dl>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="wip-art" src={getSiteImages(cfg).wip} alt="" loading="lazy" />
          <p className="wip">
            <b>Work In Progress</b>
            <br />
            {cfg.building}
          </p>
        </div>
      </Editable>

      <Editable
        label="Now"
        editor={
          <ConfigFieldEditor
            fields={[
              { key: 'currentRole', label: 'Now (role at company)', value: cfg.currentRole },
              { key: 'currentlyReading', label: 'Reading', value: cfg.currentlyReading },
              { key: 'onTheShelf', label: 'On the shelf', value: cfg.onTheShelf },
              { key: 'statusMessage', label: 'Status (footer plate)', value: cfg.statusMessage },
            ]}
          />
        }
      >
        <div className="spec-c">
          <p className="charge">NOW</p>
          <p className="charge-sub">
            <BrandText text={companyOf(cfg.currentRole)} />
          </p>
          <p className="kv2">
            <span className="dim">Reading</span>
            <br />
            <i>{cfg.currentlyReading}</i>
          </p>
          <p className="kv2">
            <span className="dim">On the shelf</span>
            <br />
            <i>{cfg.onTheShelf}</i>
          </p>
          {wins.length > 0 && (
            <p className="kv2 victory">
              <span className="dim">Victory</span>
              {wins.map((w) => (
                <span key={w}>{w}</span>
              ))}
            </p>
          )}
        </div>
      </Editable>
    </section>
  )
}
