import type { ExperienceView } from '@/lib/content'
import type { Experience } from '@/lib/db/schema'
import { ExperienceControls } from '@/components/edit/ExperienceEdit'

/** The tag beside a role title: NOW · period, NEXT · period, or just the period. */
export function RoleTag({ e }: { e: ExperienceView }) {
  const cls = e.status === 'now' ? ' now' : e.status === 'next' ? ' next' : ''
  const pre = e.status === 'now' ? 'NOW · ' : e.status === 'next' ? 'NEXT · ' : ''
  return <span className={`tag mono${cls}`}>{pre + e.period}</span>
}

/** One role: logo, title + tag, team, what it was, and (Shipped/Stack) bullets or tags. */
export default function RoleRow({ e, row, eager, hideTitle }: { e: ExperienceView; row?: Experience; eager: boolean; hideTitle?: boolean }) {
  return (
    <div className="xp-role">
      <span className="xp-logo" style={e.logoBackground ? { background: e.logoBackground } : undefined}>
        {e.logo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={e.logo} alt="" loading={eager ? undefined : 'lazy'} />
        ) : (
          <span className="xp-fb">{e.logoFallback}</span>
        )}
      </span>
      <div>
        {!hideTitle && (
          <h3 className="xp-h">
            {e.role} <RoleTag e={e} />
          </h3>
        )}
        {e.team && <p className="xp-team">{e.team}</p>}
        <ExperienceControls item={row} />
        {e.status === 'next' ? (
          <p className="xp-desc">
            {e.description}
            {e.description && ' '}Starting {e.period}.
          </p>
        ) : (
          <>
            {e.description && <p className="xp-desc">{e.description}</p>}
            {e.responsibilities.length > 0 && (
              <ol className="xp-list">
                {e.responsibilities.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ol>
            )}
            {(e.tags.length > 0 || e.highlights.length > 0) && (
              <div className="xp-stack">
                {e.tags.map((t) => (
                  <span className="chip" key={t}>
                    {t}
                  </span>
                ))}
                {e.highlights.map((h) => (
                  <span className="chip hot" key={h}>
                    {h}
                  </span>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
