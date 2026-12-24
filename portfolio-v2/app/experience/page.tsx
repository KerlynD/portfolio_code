import SiteHeader from '@/components/layout/SiteHeader'
import SiteFooter from '@/components/layout/SiteFooter'
import Rule from '@/components/cutup/Rule'
import PageHead from '@/components/cutup/PageHead'
import XpTabs from '@/components/experience/XpTabs'
import RoleRow, { RoleTag } from '@/components/experience/RoleRow'
import Timeline from '@/components/experience/Timeline'
import StackTally from '@/components/experience/StackTally'
import Editable from '@/components/edit/Editable'
import ConfigFieldEditor from '@/components/edit/ConfigFieldEditor'
import { NewExperienceButton, AddRoleButton } from '@/components/edit/ExperienceEdit'
import { getExperiences, getSiteConfig, groupExperiences, type ExperienceView } from '@/lib/content'
import { getAllExperiences } from '@/lib/db/queries'
import { isAdmin } from '@/lib/session'
import type { Experience } from '@/lib/db/schema'

export const dynamic = 'force-dynamic'

export const metadata = { title: 'Experience' }

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const year = (e?: ExperienceView) => e?.start?.slice(0, 4) ?? ''

export default async function ExperiencePage() {
  const [cfg, roles, admin] = await Promise.all([getSiteConfig(), getExperiences(), isAdmin()])
  const groups = groupExperiences(roles)
  const anchorOf = new Map(groups.flatMap((g) => g.roles.map((r) => [r.id, slug(g.roles[0].shortName)] as const)))
  const anchor = (r: ExperienceView) => anchorOf.get(r.id) ?? slug(r.shortName)
  // The newest role that has started (an upcoming one doesn't count yet).
  const latest = [...roles].filter((r) => r.start && r.status !== 'next').sort((a, b) => (a.start! > b.start! ? -1 : 1))[0] ?? roles.find((r) => r.status !== 'next')
  const oldest = [...roles].filter((r) => r.start).sort((a, b) => (a.start! < b.start! ? -1 : 1))[0] ?? roles[roles.length - 1]
  const now = roles.find((r) => r.status === 'now')
  const next = roles.find((r) => r.status === 'next')
  const domains = (cfg as { domains?: string }).domains ?? ''

  // Admin-only DB rows (keyed by extId) so the inline controls have full records.
  const rowByExtId = new Map<string, Experience>()
  if (admin) {
    try {
      for (const row of await getAllExperiences()) rowByExtId.set(row.extId, row)
    } catch {
      /* DB unavailable — controls simply won't render */
    }
  }

  return (
    <div className="shell">
      <a className="skip" href="#main">
        Skip to content
      </a>
      <SiteHeader active="experience" />
      <PageHead
        cfg={cfg}
        page="experience"
        idx="02"
        art={{ kind: 'ledger', text: groups.map((g) => g.roles[0].shortName.toUpperCase()).join(' · ') }}
        extra={<NewExperienceButton />}
        stat={
          <div className="pg-stat">
            <span className="big">{roles.length}</span>
            <span className="cap">
              {roles.length === 1 ? 'role' : 'roles'}
              <br />
              {groups.length} {groups.length === 1 ? 'company' : 'companies'}
              {year(oldest) && (
                <>
                  <br />
                  since {year(oldest)}
                </>
              )}
            </span>
          </div>
        }
        side={
          <Editable
            label="Profile"
            editor={
              <ConfigFieldEditor
                fields={[
                  { key: 'focus', label: 'Focus', value: cfg.focus },
                  { key: 'domains', label: 'Domains', value: domains },
                ]}
              />
            }
          >
            <div>
              <span className="tag mono">PROFILE</span>
              <dl className="kv">
                <dt>Focus</dt>
                <dd>{cfg.focus}</dd>
                {domains && (
                  <>
                    <dt>Domains</dt>
                    <dd>{domains}</dd>
                  </>
                )}
                {latest && (
                  <>
                    <dt>Latest role</dt>
                    <dd>
                      {latest.shortName}
                      {year(latest) && `, ${year(latest)}`}
                    </dd>
                  </>
                )}
              </dl>
            </div>
          </Editable>
        }
      />
      <Rule />

      <section className="two" id="main">
        <div>
          {groups.map((g, gi) => {
            const [newest, ...older] = g.roles
            const first = g.roles[g.roles.length - 1]
            return (
              <article className="xp" id={slug(newest.shortName)} data-view="shipped" key={g.key}>
                <div className="xp-top">
                  <XpTabs label={newest.shortName} />
                  <h2 className="xp-co">
                    {newest.shortName}
                    <small>{g.roles.length > 1 ? `${g.roles.length} roles · ${first.period} → ${newest.period}` : newest.period}</small>
                  </h2>
                </div>
                <RoleRow e={newest} row={rowByExtId.get(newest.id)} eager={gi < 2} />
                {older.map((e) => (
                  <details className="xp-older" key={e.id}>
                    <summary>
                      <span className="xp-h">{e.role}</span>
                      <RoleTag e={e} />
                    </summary>
                    <RoleRow e={e} row={rowByExtId.get(e.id)} eager={false} hideTitle />
                  </details>
                ))}
                <AddRoleButton from={rowByExtId.get(newest.id)} />
              </article>
            )
          })}
          {groups.length === 0 && <div className="xp">Nothing here yet.</div>}
        </div>

        <aside className="side">
          {(now || next) && (
            <div className="sticky note">
              <p className="cal-h">{now && next ? 'Now & next' : now ? 'Now' : 'Next'}</p>
              {now && (
                <p>
                  <b>NOW</b> · {now.shortName}
                  <br />
                  {now.role}
                  {now.team && `, ${now.team.split('|')[0].trim()}`}
                  <br />
                  <i>{now.period}</i>
                </p>
              )}
              {now && next && <div className="sep" />}
              {next && (
                <p>
                  <b>NEXT</b> · {next.shortName}
                  <br />
                  {next.role}
                  {next.team && `, ${next.team.split('|')[0].trim()}`}
                  <br />
                  <i>{next.period}</i>
                </p>
              )}
            </div>
          )}
          <div className="box">
            <p className="box-h">
              Timeline <span className="n">{roles.length}</span>
            </p>
            <Timeline roles={roles} anchor={anchor} />
          </div>
          <div className="box">
            <p className="box-h">Stack, by how often it shipped</p>
            <StackTally roles={roles} />
          </div>
        </aside>
      </section>
      <Rule />

      <SiteFooter />
    </div>
  )
}
