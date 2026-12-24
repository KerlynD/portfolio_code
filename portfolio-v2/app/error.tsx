'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import TopBar from '@/components/layout/TopBar'
import FooterPlate from '@/components/layout/FooterPlate'
import Rule from '@/components/cutup/Rule'
import Stencil from '@/components/cutup/Stencil'
import LostLinks from '@/components/lost/LostLinks'
import { SITE_IMAGE_DEFAULTS } from '@/lib/images'
import siteConfig from '@/data/siteConfig.json'
import { siteLinks } from '@/lib/links'
import { shortName } from '@/lib/site'

// The header and footer read the DB on the server, which may be what just failed,
// so this page draws them from the bundled defaults.
const NAME = shortName(siteConfig.name)

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="shell">
      <TopBar name={NAME} icon={SITE_IMAGE_DEFAULTS.favicon} />

      <section className="pg-hero" id="main">
        <h1 className="sr-only">Something broke</h1>
        <Stencil word="500" art={{ kind: 'mascot', src: SITE_IMAGE_DEFAULTS.mascot }} className="pg-word lost-word" />
        <span className="asterisk" aria-hidden="true">
          &lowast;
        </span>
      </section>
      <section className="pg-spec lost-spec">
        <div className="strip" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </div>
        <div>
          <p className="spec-name">
            This page tripped over <span>//</span>
          </p>
          <p className="lost-copy">
            Something went wrong on my end while loading it. Give it another go, or head back to the front page.
          </p>
          <div className="lost-actions">
            <button type="button" className="tab" onClick={reset}>
              Try again
            </button>
            <Link className="tab" href="/">
              Back to the start
            </Link>
          </div>
          {error.digest && <p className="lost-ref">ref {error.digest}</p>}
        </div>
      </section>
      <Rule />
      <LostLinks />

      <FooterPlate
        status={siteConfig.statusMessage}
        plate={siteConfig.plate}
        links={siteLinks(siteConfig.links)}
        name={NAME}
        location={siteConfig.location.replace(/[^\x00-\x7F]/g, '').trim()}
      />
    </div>
  )
}
