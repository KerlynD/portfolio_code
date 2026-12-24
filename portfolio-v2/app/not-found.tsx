import SiteHeader from '@/components/layout/SiteHeader'
import SiteFooter from '@/components/layout/SiteFooter'
import Rule from '@/components/cutup/Rule'
import Stencil from '@/components/cutup/Stencil'
import LostLinks from '@/components/lost/LostLinks'
import LostPath from '@/components/lost/LostPath'
import { getSiteConfig } from '@/lib/content'
import { getSiteImages } from '@/lib/images'

export const metadata = { title: 'Not Found' }

export default async function NotFound() {
  const { mascot } = getSiteImages(await getSiteConfig())
  return (
    <div className="shell">
      <SiteHeader />

      <section className="pg-hero" id="main">
        <h1 className="sr-only">Page not found</h1>
        <Stencil word="404" art={{ kind: 'mascot', src: mascot }} className="pg-word lost-word" />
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
            This page wandered off <span>//</span>
          </p>
          <p className="lost-copy">
            Error 404: nothing lives at <LostPath />. It may have moved, or the link was mistyped. Try one of these instead.
          </p>
        </div>
      </section>
      <Rule />
      <LostLinks />

      <SiteFooter />
    </div>
  )
}
