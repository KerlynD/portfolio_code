'use client'

import type { HeroConfig } from '@/lib/content'
import type { SiteImages } from '@/lib/images'
import { useEdit } from '@/components/edit/EditProvider'
import HeroEditor from './HeroEditor'

/** "✎ Hero art" over the big word, in edit mode only. */
export default function HeroEditButton({ hero, images }: { hero: HeroConfig; images: SiteImages }) {
  const { editing, openModal } = useEdit()
  if (!editing) return null
  return (
    <button type="button" className="edit-mini hero-edit" onClick={() => openModal(<HeroEditor hero={hero} images={images} />)}>
      ✎ Hero art
    </button>
  )
}
