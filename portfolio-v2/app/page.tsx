import Link from 'next/link'
import SiteHeader from '@/components/layout/SiteHeader'
import SiteFooter from '@/components/layout/SiteFooter'
import { NAV } from '@/components/layout/TopBar'
import Rule from '@/components/cutup/Rule'
import DitherImg from '@/components/cutup/DitherImg'
import Hero from '@/components/home/Hero'
import HomeSpec from '@/components/home/HomeSpec'
import NowFeature from '@/components/home/NowFeature'
import FeatureBox from '@/components/home/FeatureBox'
import NewsPane from '@/components/home/NewsPane'
import FriendsSelect from '@/components/home/FriendsSelect'
import Totals from '@/components/home/Totals'
import LinkToMe from '@/components/home/LinkToMe'
import Editable from '@/components/edit/Editable'
import ConfigFieldEditor from '@/components/edit/ConfigFieldEditor'
import NewPostButton from '@/components/edit/NewPostButton'
import PostEditButton from '@/components/edit/PostEditButton'
import { NewCommunityButton, CommunityControls } from '@/components/edit/CommunityEdit'
import RichTitle from '@/components/RichTitle'
import { getPublishedPosts, getAllCommunities, getEmojis } from '@/lib/db/queries'
import { toEmojiMap, stripEmoji } from '@/lib/emoji'
import { isAdmin } from '@/lib/session'
import { getProjects, getCommunities, getExperiences, getSiteConfig, getPageCopy, groupExperiences } from '@/lib/content'
import { getSiteImages } from '@/lib/images'
import { siteLinks } from '@/lib/links'
import { getSiteUrl } from '@/lib/site'
import { dotDate } from '@/lib/dates'
import { DITHER_PAIRS, initials, nameParts, stars } from '@/lib/format'
import type { Community } from '@/lib/db/schema'

export const dynamic = 'force-dynamic'

export default async function Home() {
  const [cfg, posts, projects, communities, experiences, emojiRows, admin] = await Promise.all([
    getSiteConfig(),
    getPublishedPosts(),
    getProjects(),
    getCommunities(),
    getExperiences(),
    getEmojis(),
    isAdmin(),
  ])
  const emojis = toEmojiMap(emojiRows)
  const { first, last } = nameParts(cfg.name)
  const intro = getPageCopy(cfg, 'home')
  const images = getSiteImages(cfg)
  const links = siteLinks(cfg.links)
  const companies = groupExperiences(experiences)
  const firstShot = projects.find((p) => p.image)

  // Admin-only DB rows (keyed by extId) so inline controls have full records.
  const communityByExtId = new Map<string, Community>()
  if (admin) {
    try {
      for (const row of await getAllCommunities()) communityByExtId.set(row.extId, row)
    } catch {
      /* DB unavailable — controls simply won't render */
    }
  }

  return (
    <div className="shell home">
      <a className="skip" href="#feed">
        Skip to writing
      </a>
      <SiteHeader active="home" />
      <Hero />
      <HomeSpec cfg={cfg} posts={posts} projects={projects} />
      <Rule />

      <section className="grid">
        <div className="col-main" id="feed">
          <h2 className="sr-only">Writing</h2>
          <Editable
            label="Intro"
            editor={
              <ConfigFieldEditor
                objectKey="pages.home"
                base={cfg.pages}
                fields={[
                  { key: 'title', label: 'Title', value: intro.title },
                  { key: 'subtitle', label: 'Subtitle', value: intro.subtitle },
                  { key: 'note', label: 'Note', value: intro.note, multiline: true },
                ]}
              />
            }
          >
            <div className="box intro">
              <p className="box-h">
                {intro.title} &#9656; <span className="dim">{intro.subtitle}</span>
                <NewPostButton className="edit-mini" />
              </p>
              {intro.note && <p>{intro.note}</p>}
            </div>
          </Editable>

          <NowFeature />

          {posts.slice(0, 3).map((p, i) => {
            const plain = stripEmoji(p.title, emojis)
            return (
              <FeatureBox
                key={p.id}
                href={`/writing/${p.slug}`}
                image={p.cover}
                imageText={plain}
                palette={DITHER_PAIRS[i % DITHER_PAIRS.length]}
                kind={p.kind}
                sub={[p.category, dotDate(p.postDate), stars(p.rating)].filter(Boolean).join(' · ')}
                title={<RichTitle text={p.title} emojis={emojis} />}
                titleText={plain}
                tabs={[
                  { label: 'Read', href: `/writing/${p.slug}` },
                  { label: 'Archives', href: '/writing' },
                ]}
                eager={i < 2}
              >
                <PostEditButton post={p} />
              </FeatureBox>
            )
          })}
          {posts.length === 0 && (
            <div className="feat feat-empty">
              <p>Writing — coming soon. Notes, writeups &amp; book/paper reviews will land here.</p>
            </div>
          )}

          <div className="pair">
            <article className="mini">
              <div className="mini-img logos">
                {companies.slice(0, 4).map((g) =>
                  g.roles[0].logo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={g.key} src={g.roles[0].logo} alt={g.company} loading="lazy" />
                  ) : (
                    <span key={g.key}>{g.roles[0].logoFallback}</span>
                  ),
                )}
              </div>
              <div className="mini-txt">
                <p className="mini-kind">EXPERIENCE</p>
                <span className="tabs">
                  <Link className="tab" href="/experience">
                    Timeline
                  </Link>
                </span>
              </div>
            </article>
            <article className="mini">
              <Link className="mini-img" href="/projects" tabIndex={-1} aria-hidden="true">
                <DitherImg src={firstShot?.image} text={firstShot?.name ?? 'projects'} dark="#1b1c20" light="#e8843a" contrast={1.4} />
              </Link>
              <div className="mini-txt">
                <p className="mini-kind">PROJECTS</p>
                <span className="tabs">
                  <Link className="tab" href="/projects">
                    All {projects.length}
                  </Link>
                </span>
              </div>
            </article>
          </div>

          <nav className="wordnav" aria-label="Sections">
            {NAV.map((n) => (
              <Link key={n.key} href={n.href}>
                {n.label}
              </Link>
            ))}
            {cfg.links.resume && (
              <a href={cfg.links.resume} target="_blank" rel="noopener noreferrer">
                Résumé
              </a>
            )}
          </nav>
        </div>

        <div className="col-side">
          <NewsPane cfg={cfg} posts={posts} experiences={experiences} communities={communities} mascot={images.mascot} />
          <FriendsSelect
            label={`${first}'s links & friends`}
            options={[
              ...links.map((l) => ({ label: l.label, href: l.href })),
              ...communities.map((c) => ({ label: c.name, href: '/about' })),
            ]}
          />
        </div>
      </section>

      <Rule />
      <section className="row3">
        <div className="box">
          <p className="box-h">
            {first} is a member of <NewCommunityButton className="edit-mini" />
          </p>
          <div className="comm-list">
            {communities.map((c, i) => (
              <div className="comm-row" key={c.id}>
                <Link className="comm" href="/about">
                  <span className="comm-ic">
                    {c.icon ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={c.icon} alt="" loading="lazy" />
                    ) : (
                      initials(c.name)
                    )}
                  </span>
                  <span className="comm-t">
                    <span className="comm-no">No. {String(i + 1).padStart(2, '0')}</span>
                    <b>{c.name}</b>
                    {c.description && <small>{c.description}</small>}
                  </span>
                </Link>
                <CommunityControls item={communityByExtId.get(c.id)} />
              </div>
            ))}
          </div>
        </div>
        <div className="box">
          <p className="box-h">Previously shipped at</p>
          <div className="shipped">
            {companies.map((g) => (
              <Link key={g.key} href="/experience">
                <figure>
                  {g.roles[0].logo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={g.roles[0].logo} alt="" loading="lazy" />
                  ) : (
                    <span className="logo-fb">{g.roles[0].logoFallback}</span>
                  )}
                  <figcaption>{g.company}</figcaption>
                </figure>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <Rule />
      <section className="row2">
        <Totals
          lead={`${last} totals`}
          items={[
            ['Posts', posts.length],
            ['Projects', projects.length],
            ['Companies', companies.length],
            ['Clubs', communities.length],
          ]}
        />
        <LinkToMe url={getSiteUrl()} first={first} last={last} mascot={images.mascot} />
      </section>

      <SiteFooter />
    </div>
  )
}
