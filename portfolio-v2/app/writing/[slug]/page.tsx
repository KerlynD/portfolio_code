import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import SiteHeader from '@/components/layout/SiteHeader'
import SiteFooter from '@/components/layout/SiteFooter'
import { getSiteConfig } from '@/lib/content'
import Rule from '@/components/cutup/Rule'
import DitherImg from '@/components/cutup/DitherImg'
import PostToc, { type TocItem } from '@/components/writing/PostToc'
import { dotDate } from '@/lib/dates'
import { DITHER_PAIRS, nameParts, stars } from '@/lib/format'
import { letter } from '@/lib/posts'
import { getPostBySlug, getPublishedPosts, getEmojis } from '@/lib/db/queries'
import { toEmojiMap, stripEmoji } from '@/lib/emoji'
import RichTitle from '@/components/RichTitle'
import { isAdmin } from '@/lib/session'
import { renderMarkdown, readingMinutes } from '@/lib/markdown'
import { headingExtension, type Heading } from '@/lib/headings'
import { codeExtension } from '@/lib/highlight'
import PostEditButton from '@/components/edit/PostEditButton'
import CopyCode from '@/components/CopyCode'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const [post, emojis] = await Promise.all([getPostBySlug(slug), getEmojis()])
  if (!post) return { title: 'Writing' }
  const title = stripEmoji(post.title, toEmojiMap(emojis))
  // Drafts get no share tags; the card image 404s for them too.
  if (!post.published) return { title }
  const description = post.excerpt || undefined
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'article',
      url: `/writing/${post.slug}`,
      publishedTime: post.postDate,
    },
    twitter: { card: 'summary_large_image', title, description },
  }
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const [cfg, post, published, emojiRows] = await Promise.all([getSiteConfig(), getPostBySlug(slug), getPublishedPosts(), getEmojis()])
  if (!post) notFound()
  // Drafts are viewable by admins (for on-site preview) but hidden from the public.
  if (!post.published && !(await isAdmin())) notFound()

  // Newest first, so the older neighbour is the next index. Drafts aren't in the list (at = -1).
  const at = published.findIndex((p) => p.id === post.id)
  const older = at < 0 ? undefined : published[at + 1]
  const newer = at < 0 ? undefined : published[at - 1]
  const emojis = toEmojiMap(emojiRows)
  const plain = stripEmoji(post.title, emojis)
  const mins = readingMinutes(post.body)
  const { first } = nameParts(cfg.name)
  const pair = DITHER_PAIRS[Math.max(0, at) % DITHER_PAIRS.length]

  const outline: Heading[] = []
  const html = renderMarkdown(post.body, emojis, [headingExtension(outline), codeExtension()])
  // Top-level headings are numbered 01, 02…; the level below gets a dash.
  const minDepth = Math.min(...outline.map((h) => h.depth))
  let n = 0
  const toc: TocItem[] = outline
    .filter((h) => h.depth <= minDepth + 1)
    .map((h) => {
      const top = h.depth === minDepth
      if (top) n++
      return { id: h.id, level: top ? 2 : 3, n: top ? String(n).padStart(2, '0') : '–', label: <RichTitle text={h.text} emojis={emojis} /> }
    })
  const showToc = toc.length >= 3

  return (
    <div className="shell">
      <a className="skip" href="#post">
        Skip to the post
      </a>
      <SiteHeader active="writing" />

      <header className="post-head">
        <div className="wr-img">
          <DitherImg src={post.cover} text={plain} dark={pair[0]} light={pair[1]} eager />
        </div>
        <div className="wr-txt">
          <div className="feat-top">
            <span className="tabs">
              <Link className="tab" href="/writing">
                « Writing
              </Link>
              {older && (
                <Link className="tab" href={`/writing/${older.slug}`}>
                  Older
                </Link>
              )}
              {newer && (
                <Link className="tab" href={`/writing/${newer.slug}`}>
                  Newer
                </Link>
              )}
              {!post.published && <span className="tab draft">Draft</span>}
            </span>
            <span>
              {at >= 0 && <span className="wr-letter">{letter(at)}.</span>} <span className="feat-kind">{post.kind}</span>
            </span>
          </div>
          <p className="feat-sub">{[post.category, dotDate(post.postDate), `${mins} min read`, stars(post.rating)].filter(Boolean).join(' · ')}</p>
          <h1 className={plain.length > 28 ? 'long' : undefined}>
            <RichTitle text={post.title} emojis={emojis} />
          </h1>
          <PostEditButton post={post} />
        </div>
      </header>

      <div className={`post-wrap${showToc ? '' : ' no-toc'}`}>
        <aside className="toc">
          {showToc && (
            <nav aria-label="Contents">
              <p className="box-h">Contents</p>
              <PostToc items={toc} />
            </nav>
          )}
          <div className="sticky note">
            <p className="cal-h">Posted</p>
            <p>
              <b>{dotDate(post.postDate)}</b>
              <br />
              {[post.category, `${mins} min read`].filter(Boolean).join(' · ').toLowerCase()}
              <br />
              by {first}
            </p>
          </div>
        </aside>
        <article className="article" id="post">
          <div dangerouslySetInnerHTML={{ __html: html }} />
          <CopyCode />
        </article>
      </div>

      {(older || newer) && (
        <nav className="post-nav" aria-label="More posts">
          {older ? (
            <Link href={`/writing/${older.slug}`}>
              <span className="d">« older</span>
              <span className="t">
                <RichTitle text={older.title} emojis={emojis} />
              </span>
            </Link>
          ) : (
            <span className="empty">this is the first one</span>
          )}
          {newer ? (
            <Link className="r" href={`/writing/${newer.slug}`}>
              <span className="d">newer »</span>
              <span className="t">
                <RichTitle text={newer.title} emojis={emojis} />
              </span>
            </Link>
          ) : (
            <span className="empty">newest one so far</span>
          )}
        </nav>
      )}
      <Rule />

      <SiteFooter />
    </div>
  )
}
