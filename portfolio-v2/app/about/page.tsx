import SiteHeader from '@/components/layout/SiteHeader'
import SiteFooter from '@/components/layout/SiteFooter'
import Rule from '@/components/cutup/Rule'
import { getSiteConfig, getCommunities, getExperiences, getPageCopy } from '@/lib/content'
import { getSiteImages, isImageSrc } from '@/lib/images'
import { getAllCommunities } from '@/lib/db/queries'
import { isAdmin } from '@/lib/session'
import { dateTag } from '@/lib/dates'
import { companyOf, nameParts } from '@/lib/format'
import { linkFields, siteLinks, type LinkKey } from '@/lib/links'
import { skillIcon, skillIconOverrides } from '@/lib/skills'
import Editable from '@/components/edit/Editable'
import ConfigFieldEditor from '@/components/edit/ConfigFieldEditor'
import ConfigListEditor from '@/components/edit/ConfigListEditor'
import SkillsEditor from '@/components/edit/SkillsEditor'
import { NewCommunityButton, CommunityControls } from '@/components/edit/CommunityEdit'
import SkillsInventory from '@/components/about/SkillsInventory'
import SkillIconsButton from '@/components/about/SkillIconsEditor'
import PhotoEditButton from '@/components/about/PhotoEditButton'
import type { Community } from '@/lib/db/schema'

export const dynamic = 'force-dynamic'

export const metadata = { title: 'About' }

// Sticker marks for achievements with no mark of their own, from the icon keyword.
const KEYWORD_MARK: Record<string, string> = { graduation: 'GRAD', trophy: 'WIN' }

// 88×31 looks per link: tint class + glyph.
const LOOKS: Record<LinkKey, [string, string]> = {
  github: ['ink', 'GH'],
  linkedin: ['', 'in'],
  resume: ['alt', 'CV'],
  email: ['grn', '@'],
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

export default async function AboutPage() {
  const [cfg, communities, roles, admin] = await Promise.all([getSiteConfig(), getCommunities(), getExperiences(), isAdmin()])
  const copy = getPageCopy(cfg, 'about')
  const images = getSiteImages(cfg)
  const location = cfg.location.replace(/[^\x00-\x7F]/g, '').trim()
  const { first } = nameParts(cfg.name)
  const now = companyOf(cfg.currentRole)
  const yy = cfg.graduationYear.slice(-2)
  const aboutMore = (cfg as { aboutMore?: string }).aboutMore ?? ''
  const achievements = cfg.achievements as Record<string, string>[]

  // "Prev @": past roles, one per company, by short name.
  const prev: string[] = []
  const seen = new Set<string>()
  for (const r of roles) {
    const key = r.company.trim().toLowerCase()
    if (r.status !== 'past' || seen.has(key)) continue
    seen.add(key)
    prev.push(r.shortName)
  }

  const overrides = skillIconOverrides(cfg)
  const skillGroups = Object.entries(cfg.skills as Record<string, string[]>).map(([name, list]) => ({
    name,
    skills: (list ?? []).map((s) => {
      const { src, color } = skillIcon(s, overrides)
      return { name: s, icon: src, color }
    }),
  }))
  const allSkills = skillGroups.flatMap((g) => g.skills.map((s) => s.name))

  // Admin-only DB rows (keyed by extId) so inline community controls have the full record.
  const communityByExtId = new Map<string, Community>()
  if (admin) {
    try {
      for (const row of await getAllCommunities()) communityByExtId.set(row.extId, row)
    } catch {
      /* DB unavailable: controls simply won't render */
    }
  }

  return (
    <div className="shell">
      <SiteHeader active="about" />

      <section className="ab-hero" id="main">
        <span className="ab-ghost" aria-hidden="true">
          {(copy.word || copy.title).toUpperCase()}
        </span>
        <div className="ab-left">
          <figure className="ab-photo">
            <div className="strip" aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={images.profile} alt={`Portrait of ${cfg.name}`} />
            <figcaption className="figcap">fig. 2 &middot; whoami :: {first.toLowerCase()}</figcaption>
            <span className="asterisk" aria-hidden="true">
              &lowast;
            </span>
            <PhotoEditButton images={images} />
          </figure>
        </div>

        <div className="ab-sheet">
          <Editable
            label="Profile"
            editor={
              <ConfigFieldEditor
                fields={[
                  { key: 'name', label: 'Full name (shown in full only here)', value: cfg.name },
                  { key: 'aboutTagline', label: 'Quote', value: cfg.aboutTagline },
                  { key: 'bio', label: 'Lead', value: cfg.bio, multiline: true },
                  { key: 'currentRole', label: 'Now (role at company)', value: cfg.currentRole },
                  { key: 'education', label: 'Education', value: cfg.education },
                  { key: 'location', label: 'Based', value: cfg.location },
                  { key: 'focus', label: 'Focus', value: cfg.focus },
                ]}
              />
            }
          >
            <div className="ab-top">
              <h1 className="ab-name">
                {cfg.name} <span>//</span>
              </h1>
              <Editable
                label="Page heading"
                editor={
                  <ConfigFieldEditor
                    objectKey="pages.about"
                    base={cfg.pages}
                    fields={[
                      { key: 'word', label: 'Ghost word', value: copy.word ?? '' },
                      { key: 'subtitle', label: 'Subtitle', value: copy.subtitle },
                    ]}
                  />
                }
              >
                <p className="spec-title">
                  <span className="idx">05</span> {copy.subtitle}
                </p>
              </Editable>
              {cfg.aboutTagline && <p className="ab-quote">&ldquo;{cfg.aboutTagline}&rdquo;</p>}
              <p className="ab-lead">{cfg.bio}</p>
              {prev.length > 0 && <p className="ab-prev">Prev @ {prev.join(', ')}</p>}
              <ul className="ab-flags">
                {[location, cfg.education, now, cfg.focus].filter(Boolean).map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </div>
          </Editable>

          <div className="ab-cols">
            <Editable
              label="Who I am"
              editor={
                <ConfigFieldEditor
                  fields={[
                    { key: 'aboutDescription', label: 'Who I am', value: cfg.aboutDescription, multiline: true },
                    { key: 'aboutMore', label: 'Second paragraph', value: aboutMore, multiline: true },
                  ]}
                />
              }
            >
              <div className="ab-body">
                <p className="h">Who I am</p>
                <p>{cfg.aboutDescription}</p>
                {aboutMore && <p>{aboutMore}</p>}
              </div>
            </Editable>

            <Editable
              label="Vitals"
              editor={
                <ConfigFieldEditor
                  fields={[
                    { key: 'location', label: 'Based', value: cfg.location },
                    { key: 'school', label: 'School', value: cfg.school },
                    { key: 'graduationYear', label: 'Graduation year', value: cfg.graduationYear },
                    { key: 'currentRole', label: 'Now (role at company)', value: cfg.currentRole },
                    { key: 'focus', label: 'Focus', value: cfg.focus },
                    { key: 'currentlyReading', label: 'Reading', value: cfg.currentlyReading },
                    { key: 'onTheShelf', label: 'On the shelf', value: cfg.onTheShelf },
                    { key: 'building', label: 'Building', value: cfg.building },
                    { key: 'statusMessage', label: 'Status', value: cfg.statusMessage },
                  ]}
                />
              }
            >
              <div className="ab-vitals">
                <span className="tag mono">{dateTag()}</span>
                <dl className="ab-kv">
                  <dt>Based</dt>
                  <dd>{location}</dd>
                  <dt>School</dt>
                  <dd>
                    {cfg.school} &apos;{yy}
                  </dd>
                  <dt>Now</dt>
                  <dd>{now}</dd>
                  <dt>Focus</dt>
                  <dd>{cfg.focus}</dd>
                  <span className="sep" />
                  <dt>Reading</dt>
                  <dd>{cfg.currentlyReading}</dd>
                  <dt>On the shelf</dt>
                  <dd>{cfg.onTheShelf}</dd>
                  <dt>Building</dt>
                  <dd>{cfg.building}</dd>
                  <span className="sep" />
                  <dt>Status</dt>
                  <dd>{cfg.statusMessage}</dd>
                </dl>
              </div>
            </Editable>
          </div>
        </div>
      </section>

      <Rule />

      <section className="two ab-two">
        <div className="box">
          <p className="box-h">
            {first} is a member of <NewCommunityButton />
          </p>
          {communities.map((c) => (
            <div className="comm-full" key={c.id}>
              {c.icon ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={c.icon} alt="" loading="lazy" />
              ) : (
                <span className="ic">{initials(c.name)}</span>
              )}
              <div>
                <b>{c.name}</b>
                <p>{c.description}</p>
                <CommunityControls item={communityByExtId.get(c.id)} />
              </div>
            </div>
          ))}
        </div>

        <aside className="side">
          <Editable label="Skills" editor={<SkillsEditor value={cfg.skills as Record<string, string[]>} />}>
            <div className="inv-wrap">
              <SkillsInventory groups={skillGroups} />
              <SkillIconsButton skills={allSkills} value={overrides} />
            </div>
          </Editable>

          <Editable
            label="Links"
            editor={<ConfigFieldEditor objectKey="links" base={cfg.links} fields={linkFields(cfg.links)} />}
          >
            <div className="box">
              <p className="box-h">Find me</p>
              <div className="btns">
                {siteLinks(cfg.links).map((l) => {
                  const [tint, glyph] = LOOKS[l.key]
                  return (
                    <a
                      key={l.key}
                      className={`b88 ${tint}`}
                      href={l.href}
                      aria-label={l.label}
                      {...(l.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    >
                      <span className="glyph">{glyph}</span>
                      <span>
                        {l.label.toUpperCase().slice(0, 8)}
                        <br />
                        <em>{first.toUpperCase()}</em>
                      </span>
                    </a>
                  )
                })}
              </div>
            </div>
          </Editable>
        </aside>
      </section>

      <Editable
        label="Achievements"
        editor={
          <ConfigListEditor
            configKey="achievements"
            itemLabel="achievement"
            fields={[
              { key: 'title', label: 'Title' },
              { key: 'organization', label: 'Organization' },
              { key: 'description', label: 'Description', multiline: true },
              { key: 'mark', label: 'Sticker mark', placeholder: 'blank: GRAD / WIN from the icon keyword' },
              {
                key: 'icon',
                label: "Icon (upload, or type 'graduation'/'trophy')",
                image: true,
                placeholder: 'https://… or graduation / trophy',
              },
            ]}
            value={achievements}
          />
        }
      >
        <section className="ab-ach">
          <p className="box-h">
            Achievements &#9656; <span className="dim">stuck to the fridge</span>
          </p>
          <div className="stickers">
            {achievements.map((a, i) => {
              const mark = a.mark?.trim() || KEYWORD_MARK[a.icon] || ''
              return (
                <article className="stk" key={i}>
                  {mark && (
                    <span className="mk" aria-hidden="true">
                      {mark.toUpperCase()}
                    </span>
                  )}
                  <h3>{a.title}</h3>
                  <p className="org">
                    {isImageSrc(a.icon) && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={a.icon} alt="" loading="lazy" />
                    )}
                    {a.organization}
                  </p>
                  <p>{a.description}</p>
                </article>
              )
            })}
          </div>
        </section>
      </Editable>

      <Rule />
      <SiteFooter />
    </div>
  )
}
