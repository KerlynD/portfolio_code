import { getHero, getSiteConfig } from '@/lib/content'
import { getSiteImages } from '@/lib/images'
import { isAdmin } from '@/lib/session'
import { shortName } from '@/lib/site'
import Stencil from '@/components/cutup/Stencil'
import HeroEditButton from './HeroEditButton'

/** The big stretched word on Home with the hero art halftoned inside it. */
export default async function Hero() {
  const [cfg, admin] = await Promise.all([getSiteConfig(), isAdmin()])
  const hero = getHero(cfg)
  const images = getSiteImages(cfg)
  return (
    <section className="hero">
      <h1 className="sr-only">
        {shortName(cfg.name)}, {cfg.title}
      </h1>
      <Stencil
        word={hero.word}
        art={{ kind: 'photo', src: images.heroArt, focusX: hero.focusX, focusY: hero.focusY, zoom: hero.zoom }}
        halo={hero.halo}
        tone={hero.tone}
        cool={hero.cool}
        warm={hero.warm}
        className="hero-word"
      />
      <span className="asterisk" aria-hidden="true">
        &lowast;
      </span>
      {admin && <HeroEditButton hero={hero} images={images} />}
    </section>
  )
}
