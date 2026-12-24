import Link from 'next/link'
import SiteHeader from '@/components/layout/SiteHeader'
import SiteFooter from '@/components/layout/SiteFooter'
import Rule from '@/components/cutup/Rule'
import PageHead from '@/components/cutup/PageHead'
import DitherImg from '@/components/cutup/DitherImg'
import MonthCalendar from '@/components/cutup/MonthCalendar'
import KindFilter from '@/components/writing/KindFilter'
import RichTitle from '@/components/RichTitle'
import NewPostButton from '@/components/edit/NewPostButton'
import PostEditButton from '@/components/edit/PostEditButton'
import { getSiteConfig } from '@/lib/content'
import { getPublishedPosts, getAllPosts, getEmojis } from '@/lib/db/queries'
import { toEmojiMap, stripEmoji } from '@/lib/emoji'
import { isAdmin } from '@/lib/session'
import { readingMinutes } from '@/lib/markdown'
import { getSiteImages } from '@/lib/images'
import { getSiteUrl } from '@/lib/site'
import { dotDate, monthName } from '@/lib/dates'
import { DITHER_PAIRS, nameParts, stars } from '@/lib/format'
import { letter, plainBody, sectionTitles } from '@/lib/posts'

export const dynamic = 'force-dynamic'

export const metadata = { title: 'Writing' }

const KINDS = ['Post', 'Review', 'Paper Notes']

export default async function WritingPage() {
  const [cfg, published, emojiRows, admin] = await Promise.all([getSiteConfig(), getPublishedPosts(), getEmojis(), isAdmin()])
  // Admins see drafts too (so they can edit them on-site); the public sees only published posts.
  const feed = admin ? await getAllPosts().catch(() => published) : published
  const emojis = toEmojiMap(emojiRows)
  const { first } = nameParts(cfg.name)
  const images = getSiteImages(cfg)
  const mins = feed.map((p) => readingMinutes(p.body))
  const total = published.reduce((a, p) => a + readingMinutes(p.body), 0)
  const kinds = [...new Set([...KINDS, ...feed.map((p) => p.kind)])].map((kind) => ({ kind, n: feed.filter((p) => p.kind === kind).length }))

  // Archive: one calendar per month that has a post, newest first.
  const months = new Map<string, Set<number>>()
  for (const p of published) {
    const key = p.postDate.slice(0, 7)
    months.set(key, (months.get(key) ?? new Set()).add(Number(p.postDate.slice(8, 10))))
  }
  const host = getSiteUrl().replace(/^https?:\/\/(www\.)?/, '')
  const noteText = published.slice(0, 4).map((p) => plainBody(p.body)).join(' ').slice(0, 4000) || 'notes · reviews · paper notes · '

  return (
    <div className="shell">
      <a className="skip" href="#main">
        Skip to content
      </a>
      <SiteHeader active="writing" />
      <PageHead
        cfg={cfg}
        page="writing"
        idx="04"
        art={{ kind: 'notes', text: noteText }}
        extra={<NewPostButton className="edit-mini" />}
        stat={
          <div className="pg-stat">
            <span className="big">{published.length}</span>
            <span className="cap">
              {published.length === 1 ? 'post' : 'posts'}
              <br />
              {total} min of reading
              <br />
              newest first
            </span>
          </div>
        }
        side={<KindFilter kinds={kinds} />}
      />
      <Rule />

      <section className="two" id="main">
        <div>
          {feed.map((p, i) => {
            const plain = stripEmoji(p.title, emojis)
            const href = `/writing/${p.slug}`
            const sections = sectionTitles(p.body).length
            return (
              <article className="wr" data-kind={p.kind} key={p.id}>
                <Link className="wr-img" href={href} tabIndex={-1} aria-hidden="true">
                  <DitherImg src={p.cover} text={plain} dark={DITHER_PAIRS[i % DITHER_PAIRS.length][0]} light={DITHER_PAIRS[i % DITHER_PAIRS.length][1]} eager={i < 2} />
                </Link>
                <div className="wr-txt">
                  <div className="feat-top">
                    <span className="tabs">
                      <Link className="tab" href={href}>
                        Read
                      </Link>
                      <span className="tab">{mins[i]} min</span>
                      {!p.published && <span className="tab draft">Draft</span>}
                    </span>
                    <span>
                      <span className="wr-letter">{letter(i)}.</span> <span className="feat-kind">{p.kind}</span>
                    </span>
                  </div>
                  <p className="feat-sub">
                    {[p.category, dotDate(p.postDate), sections > 1 ? `${sections} sections` : '', stars(p.rating)].filter(Boolean).join(' · ')}
                  </p>
                  <h2 className={`wr-title${plain.length > 24 ? ' long' : ''}`}>
                    <Link href={href}>
                      <RichTitle text={p.title} emojis={emojis} />
                    </Link>
                  </h2>
                  {p.excerpt && <p className="wr-ex">{p.excerpt}</p>}
                  <div className="wr-more">
                    <Link href={href}>continue reading »</Link>
                    <PostEditButton post={p} />
                  </div>
                </div>
              </article>
            )
          })}
          {feed.length === 0 && (
            <div className="wr-empty">
              <b>Nothing yet</b>
              <p>Posts &amp; reviews will show up here.</p>
            </div>
          )}
          <p className="pj-empty" id="wr-none" hidden>
            nothing ticked. tick a kind above.
          </p>
        </div>

        <aside className="side">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="mascot" src={images.mascot} alt="" width={104} height={104} />
          {months.size > 0 && (
            <div className="sticky note">
              <p className="cal-h">Archive</p>
              <div className="months">
                {[...months].map(([key, days]) => {
                  const [y, m] = key.split('-').map(Number)
                  return (
                    <div key={key}>
                      <p className="cal-h">
                        {monthName(y, m)} {y}
                      </p>
                      <MonthCalendar y={y} m={m} marked={days} ring />
                    </div>
                  )
                })}
              </div>
              <p className="cal-f">circled = a post went up</p>
            </div>
          )}
          {published.length > 0 && (
            <div className="news">
              <div className="news-head" aria-hidden="true">
                <span className="lights">
                  <i />
                  <i />
                  <i />
                </span>
                <span className="url">{host}/writing</span>
              </div>
              <div className="news-body recent" tabIndex={0} aria-label="Recent posts">
                {published.slice(0, 8).map((p, i) => {
                  const secs = sectionTitles(p.body).map((s) => stripEmoji(s, emojis))
                  return (
                    <div key={p.id}>
                      {i > 0 && <hr />}
                      <h3>{dotDate(p.postDate)}</h3>
                      <p className="news-item">
                        <Link href={`/writing/${p.slug}`}>
                          <RichTitle text={p.title} emojis={emojis} />
                        </Link>
                        {secs.length > 0 ? `: ${secs.join(', ')}.` : p.excerpt ? `: ${p.excerpt}` : ''}
                        <span className="by">
                          posted by {first} · {readingMinutes(p.body)} min read
                        </span>
                      </p>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </aside>
      </section>
      <Rule />

      <SiteFooter />
    </div>
  )
}
