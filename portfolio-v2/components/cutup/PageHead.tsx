import type { ReactNode } from 'react'
import type { PageKey, SiteConfig } from '@/lib/content'
import { getPageCopy } from '@/lib/content'
import type { StencilArt } from '@/lib/cutup/art'
import Editable from '@/components/edit/Editable'
import ConfigFieldEditor from '@/components/edit/ConfigFieldEditor'
import Stencil from './Stencil'

/**
 * The top of a sub-page: the page's word cut through its art, then the spec row
 * (title + subtitle + note, a big stat, and a third column the page fills in).
 */
export default function PageHead({
  cfg,
  page,
  idx,
  art,
  stat,
  side,
  extra,
}: {
  cfg: SiteConfig
  page: PageKey
  idx: string
  art: StencilArt
  stat?: ReactNode
  side?: ReactNode
  /** Under the note, e.g. an edit-mode "+ New" button. */
  extra?: ReactNode
}) {
  const copy = getPageCopy(cfg, page)
  return (
    <>
      <section className="pg-hero">
        <h1 className="sr-only">{copy.title}</h1>
        <Stencil word={(copy.word || copy.title).toUpperCase()} art={art} className="pg-word" />
        <span className="asterisk" aria-hidden="true">
          &lowast;
        </span>
      </section>
      <section className="pg-spec">
        <div className="strip" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </div>
        <Editable
          label="Page heading"
          editor={
            <ConfigFieldEditor
              objectKey={`pages.${page}`}
              base={cfg.pages}
              fields={[
                { key: 'word', label: 'Big word', value: copy.word ?? '' },
                { key: 'title', label: 'Title', value: copy.title },
                { key: 'subtitle', label: 'Subtitle', value: copy.subtitle },
                { key: 'note', label: 'Note', value: copy.note, multiline: true },
              ]}
            />
          }
        >
          <div>
            <p className="spec-name">
              {copy.title} <span>//</span>
            </p>
            <p className="spec-title">
              <span className="idx">{idx}</span> {copy.subtitle}
            </p>
            {copy.note && <p className="pg-note">{copy.note}</p>}
            {extra}
          </div>
        </Editable>
        <div>{stat}</div>
        <div>{side}</div>
      </section>
    </>
  )
}
