'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import TopBar from '@/components/layout/TopBar'
import FooterPlate from '@/components/layout/FooterPlate'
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
      <TopBar name={NAME} />

      <main className="lost">
        <section className="panel">
          <div className="ph">
            <span className="title big">Something broke</span>
            <span className="arch mono">ERR 500</span>
          </div>
          <div className="lost-hero">
            <div className="lost-big" aria-hidden="true">500</div>
            <div className="copy">
              <h1>This page tripped over.</h1>
              <p>
                Something went wrong on my end while loading it. Give it another go, or head back
                to the front page.
              </p>
              <div className="lost-actions">
                <button type="button" className="lost-btn" onClick={reset}>Try again</button>
                <Link href="/">Back to the start »</Link>
              </div>
              {error.digest && <div className="lost-ref">ref {error.digest}</div>}
            </div>
            <div className="lost-tape" aria-hidden="true" />
          </div>
        </section>
      </main>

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
