'use client'

import type { SiteImages } from '@/lib/images'
import { useEdit } from '@/components/edit/EditProvider'
import SiteImagesEditor from '@/components/edit/SiteImagesEditor'

/** "✎ Photo" on the pinned print, in edit mode only; opens the Site images modal. */
export default function PhotoEditButton({ images }: { images: SiteImages }) {
  const { editing, openModal } = useEdit()
  if (!editing) return null
  return (
    <button type="button" className="edit-mini photo-edit" onClick={() => openModal(<SiteImagesEditor value={images} />)}>
      ✎ Photo
    </button>
  )
}
