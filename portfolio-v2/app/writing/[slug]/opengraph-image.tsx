import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ImageResponse } from 'next/og'
import { notFound } from 'next/navigation'
import { getSiteConfig } from '@/lib/content'
import { getPostBySlug, getPublishedPosts, getEmojis } from '@/lib/db/queries'
import { toEmojiMap, stripEmoji } from '@/lib/emoji'
import { readingMinutes } from '@/lib/markdown'
import { getSiteUrl, shortName } from '@/lib/site'
import { dotDate } from '@/lib/dates'
import { letter } from '@/lib/posts'

export const dynamic = 'force-dynamic'
export const alt = 'Post share card'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

// The image renderer can't read CSS variables, so these mirror the tokens in cutup.css.
const c = {
  page: '#d7d7d3',
  panel: '#ffffff',
  ink: '#1b1c20',
  ink2: '#55565d',
  line: '#c4c4bf',
  tab: '#d6d6d2',
  plate: '#2a2b30',
  blue: '#2348dc',
  orange: '#e8843a',
  sticky: '#f7e35c',
}

const PLATE_H = 112
const SLANT = 46
const SHARD = 96
const GAP = 26
// the plate body fills what's left of the row after the 56px margins and two shards
const BODY_W = size.width - 112 - 2 * (SHARD + GAP)
const slanted = (w: number) => `polygon(${SLANT}px 0px, ${w}px 0px, ${w - SLANT}px ${PLATE_H}px, 0px ${PLATE_H}px)`

const font = (file: string) => readFile(join(process.cwd(), 'app/fonts', file))

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const post = await getPostBySlug(slug)
  if (!post || !post.published) notFound()

  const [cfg, published, emojis, unbounded, archivo, oswald, vt323] = await Promise.all([
    getSiteConfig(),
    getPublishedPosts(),
    getEmojis(),
    font('Unbounded-Black.ttf'),
    font('Archivo-ExtraBold.ttf'),
    font('Oswald-Light.ttf'),
    font('VT323-Regular.ttf'),
  ])
  const name = shortName(cfg.name)
  const word = name.split(' ')[0].toUpperCase()
  const title = stripEmoji(post.title, toEmojiMap(emojis))
  const at = published.findIndex((p) => p.id === post.id)
  const sub = [post.category, dotDate(post.postDate)].filter(Boolean).join(' · ').toUpperCase()
  const host = getSiteUrl().replace(/^https?:\/\/(www\.)?/, '')
  const tab = { display: 'flex', background: c.tab, color: c.ink, fontFamily: 'Archivo', fontSize: 16, letterSpacing: 1, padding: '6px 14px 5px', marginRight: 6 }

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: c.page, fontFamily: 'Oswald' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '30px 56px 0' }}>
          <div style={{ fontFamily: 'Unbounded', fontSize: 54, lineHeight: 1, color: c.blue, letterSpacing: -1 }}>{word}</div>
          <div style={{ display: 'flex', fontFamily: 'VT323', fontSize: 34, color: '#fff', background: c.blue, padding: '2px 12px 0' }}>{dotDate(post.postDate)}</div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', flex: 1, margin: '22px 56px 0', padding: '16px 24px 22px', background: c.panel }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', borderBottom: `2px solid ${c.line}`, paddingBottom: 8 }}>
            <div style={{ display: 'flex' }}>
              <span style={tab}>READ</span>
              <span style={tab}>{`${readingMinutes(post.body)} MIN`}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline' }}>
              {at >= 0 && <span style={{ fontFamily: 'Archivo', fontSize: 40, color: c.blue, marginRight: 10 }}>{`${letter(at)}.`}</span>}
              <span style={{ fontSize: 46, lineHeight: 1, color: c.ink, textTransform: 'uppercase' }}>{post.kind}</span>
            </div>
          </div>
          <div style={{ display: 'flex', marginTop: 12, fontSize: 24, letterSpacing: 2, color: c.ink }}>{sub}</div>
          <div
            style={{
              display: 'block', lineClamp: 2, marginTop: 'auto', color: c.ink, textTransform: 'uppercase',
              lineHeight: 0.98, fontSize: title.length > 34 ? 64 : 88,
            }}
          >
            {title}
          </div>
        </div>

        {/* the footer plate: three slanted shards, then the body with an orange edge */}
        <div style={{ display: 'flex', height: PLATE_H, margin: '22px 56px 30px' }}>
          {[0, 1].map((i) => (
            <div key={i} style={{ display: 'flex', width: SHARD, height: PLATE_H, marginRight: GAP, background: c.plate, clipPath: slanted(SHARD) }} />
          ))}
          <div
            style={{
              display: 'flex', position: 'relative', width: BODY_W, alignItems: 'center', justifyContent: 'space-between',
              padding: `0 ${SLANT + 50}px 0 ${SLANT + 24}px`, background: c.plate, clipPath: slanted(BODY_W),
            }}
          >
            <div style={{ display: 'flex', position: 'absolute', right: 0, top: 0, width: SLANT + 30, height: PLATE_H, background: c.orange }} />
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontFamily: 'Archivo', fontSize: 13, letterSpacing: 3, color: '#a9abb4' }}>WRITING</span>
              <span style={{ fontFamily: 'Archivo', fontSize: 34, color: '#f1f0ea' }}>{name}</span>
            </div>
            <span style={{ fontFamily: 'VT323', fontSize: 30, color: c.sticky }}>{`${host}/writing`}</span>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: 'Unbounded', data: unbounded, weight: 900, style: 'normal' },
        { name: 'Archivo', data: archivo, weight: 800, style: 'normal' },
        { name: 'Oswald', data: oswald, weight: 300, style: 'normal' },
        { name: 'VT323', data: vt323, weight: 400, style: 'normal' },
      ],
    },
  )
}
