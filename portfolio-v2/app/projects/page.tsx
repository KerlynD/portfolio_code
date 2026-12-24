import Link from 'next/link'
import SiteHeader from '@/components/layout/SiteHeader'
import SiteFooter from '@/components/layout/SiteFooter'
import Rule from '@/components/cutup/Rule'
import PageHead from '@/components/cutup/PageHead'
import DitherImg from '@/components/cutup/DitherImg'
import WinPlate from '@/components/projects/WinPlate'
import ProjectFilter from '@/components/projects/ProjectFilter'
import { NewProjectButton, ProjectControls } from '@/components/edit/ProjectEdit'
import { getProjects, getSiteConfig } from '@/lib/content'
import { getAllProjects } from '@/lib/db/queries'
import { isAdmin } from '@/lib/session'
import { DITHER_PAIRS, TECH_GROUPS } from '@/lib/format'
import type { Project } from '@/lib/db/schema'

export const dynamic = 'force-dynamic'

export const metadata = { title: 'Projects' }

const bareUrl = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')
// github.com/owner/repo → repo; anything else stays whole.
const repoName = (url: string) => bareUrl(url).match(/^github\.com\/[^/]+\/(.+)$/)?.[1] ?? bareUrl(url)

const LINK_LABELS: Record<string, string> = { live: 'Live', github: 'GitHub', devpost: 'Devpost' }

export default async function ProjectsPage() {
  const [cfg, projects, admin] = await Promise.all([getSiteConfig(), getProjects(), isAdmin()])
  const wins = projects.filter((p) => p.hackathon)
  const live = projects.filter((p) => p.links?.live).length
  const groups = TECH_GROUPS.map((g) => ({ label: g.label, ids: projects.filter((p) => p.tags.some(g.match)).map((p) => p.id) })).filter((g) => g.ids.length)
  const n = String(projects.length).padStart(2, '0')
  const github = cfg.links.github
  const repos = projects.filter((p) => p.links?.github)

  // Editable DB rows for admins (keyed by extId).
  const rowByExtId = new Map<string, Project>()
  if (admin) {
    try {
      for (const row of await getAllProjects()) rowByExtId.set(row.extId, row)
    } catch {
      /* DB unavailable */
    }
  }

  return (
    <div className="shell">
      <a className="skip" href="#main">
        Skip to content
      </a>
      <SiteHeader active="projects" />
      <PageHead
        cfg={cfg}
        page="projects"
        idx="03"
        art={{ kind: 'collage', images: projects.map((p) => p.image).filter((s): s is string => !!s) }}
        extra={<NewProjectButton />}
        stat={
          <div className="pg-stat">
            <span className="big">{projects.length}</span>
            <span className="cap">
              projects shipped
              <br />
              {wins.length} {wins.length === 1 ? 'win' : 'wins'}
              <br />
              {live} live right now
            </span>
          </div>
        }
        side={<ProjectFilter groups={groups} all={projects.map((p) => p.id)} />}
      />
      <Rule />

      <section className="pj-grid" id="main">
        {projects.map((p, i) => {
          const pair = DITHER_PAIRS[i % DITHER_PAIRS.length]
          const links = Object.entries(p.links ?? {}).filter(([, v]) => v)
          const notes = p.description && p.description !== p.shortDescription ? p.description : ''
          return (
            <article className="pj" id={`pj-${p.id}`} key={p.id}>
              <div className="pj-img">
                <DitherImg
                  src={p.image}
                  text={p.name}
                  alt={p.confidential ? `${p.name}, redacted` : `${p.name} screenshot`}
                  dark={pair[0]}
                  light={pair[1]}
                  redact={p.confidential}
                  eager={i < 2}
                />
                {p.confidential && (
                  <div className="redact">
                    <b>CONFIDENTIAL</b>
                  </div>
                )}
                {links.length > 0 && (
                  <span className="tabs">
                    {links.map(([k, url]) => (
                      <a key={k} className="tab" href={url} target="_blank" rel="noopener noreferrer">
                        {LINK_LABELS[k] ?? k}
                      </a>
                    ))}
                  </span>
                )}
                {p.hackathon && <WinPlate hackathon={p.hackathon} />}
              </div>
              <div className="pj-top">
                <span className="pj-kind">{p.tags.slice(0, 2).join(' / ').toLowerCase()}</span>
                <span className="pj-n">
                  {String(i + 1).padStart(2, '0')}/{n}
                </span>
              </div>
              <h2 className={`pj-title${p.name.length > 18 ? ' long' : ''}`}>{p.name}</h2>
              <ProjectControls item={rowByExtId.get(p.id)} />
              <p className="pj-blurb">{p.shortDescription}</p>
              <div className="pj-tags">
                {p.tags.map((t) => (
                  <span className="chip" key={t}>
                    {t}
                  </span>
                ))}
              </div>
              {notes && (
                <details>
                  <summary>Build notes ▸</summary>
                  {notes.split(/\n+/).map((t, j) => (
                    <p key={j}>{t}</p>
                  ))}
                </details>
              )}
              {links.length === 0 && <p className="private">source private — ask me about it</p>}
            </article>
          )
        })}
        <p className="pj-empty" id="pj-empty" hidden>
          nothing with that stack (yet).
        </p>
      </section>
      <Rule />

      <section className="row2 pj-foot">
        <div className="box">
          <p className="box-h">
            Hackathon wins <span className="n">{wins.length}</span>
          </p>
          <div className="wins">
            {wins.map((p) => (
              <a className="win" href={`#pj-${p.id}`} key={p.id}>
                <WinPlate hackathon={p.hackathon!} inline />
                <span className="win-name">{p.name}</span>
              </a>
            ))}
            {wins.length === 0 && <p className="dim">None yet.</p>}
          </div>
        </div>
        <div className="box">
          <p className="box-h">Every repo lives at</p>
          {github && (
            <a className="repo-home" href={github} target="_blank" rel="noopener noreferrer">
              {bareUrl(github)} <span aria-hidden="true">↗</span>
            </a>
          )}
          <ul className="repos">
            {repos.map((p) => (
              <li key={p.id}>
                <a href={p.links!.github!} target="_blank" rel="noopener noreferrer">
                  <span className="repo-name">{p.name}</span>
                  <span className="repo-dots" aria-hidden="true" />
                  <span className="repo-path">{repoName(p.links!.github!)}</span>
                </a>
              </li>
            ))}
          </ul>
          <span className="tabs">
            <Link className="tab" href="/experience">
              Where I built them
            </Link>
          </span>
        </div>
      </section>

      <SiteFooter />
    </div>
  )
}
