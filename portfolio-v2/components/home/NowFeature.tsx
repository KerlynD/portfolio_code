import { getSiteConfig, getExperiences, getNowSlot } from '@/lib/content'
import { getPublishedPosts } from '@/lib/db/queries'
import { dotDate } from '@/lib/dates'
import Editable from '@/components/edit/Editable'
import SlotSourceEditor from '@/components/edit/SlotSourceEditor'
import FeatureBox from './FeatureBox'

/**
 * The first box on Home. What it shows is the `now` slot: the latest role, the latest
 * post, or custom text (switched with the pencil).
 */
export default async function NowFeature() {
  const cfg = await getSiteConfig()
  const slot = getNowSlot(cfg)
  let v: { title: string; sub: string; image: string | null; href: string; contain: boolean } | null = null

  if (slot.source === 'latestPost') {
    const p = (await getPublishedPosts())[0]
    if (p) v = { title: p.title, sub: `${p.kind} · ${dotDate(p.postDate)}`, image: p.cover, href: `/writing/${p.slug}`, contain: false }
  } else if (slot.source === 'custom' && slot.title) {
    v = { title: slot.title, sub: [slot.subtitle, slot.body].filter(Boolean).join(' · '), image: slot.image || null, href: '/about', contain: false }
  }
  if (!v) {
    const e = (await getExperiences())[0]
    if (e) v = { title: e.role, sub: [e.company, e.team.split('|')[0].trim()].filter(Boolean).join(' · '), image: e.logo, href: '/experience', contain: true }
  }
  const slots = (cfg as unknown as { slots?: Record<string, unknown> }).slots ?? {}

  return (
    <Editable label="Now box" editor={<SlotSourceEditor slotName="now" slot={slot} allSlots={slots} />}>
      {v ? (
        <FeatureBox
          href={v.href}
          image={v.image}
          imageText={v.title}
          palette={['#0f1c5c', '#9fb3ff']}
          fit={v.contain ? 'contain' : 'cover'}
          kind="Now"
          sub={v.sub}
          title={v.title}
          titleText={v.title}
          tabs={[{ label: 'More', href: v.href }]}
          eager
        />
      ) : (
        <div className="feat feat-empty">Nothing here yet.</div>
      )}
    </Editable>
  )
}
