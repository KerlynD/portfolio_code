'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { updateConfig } from '@/lib/actions/config'
import { isImageSrc } from '@/lib/images'
import { usePlainImages } from '@/components/cutup/PlainImages'

/**
 * "Show the original" checkbox under an image field. It writes config `plainImages`
 * right away (it isn't part of the surrounding form), so it applies wherever that
 * image is dithered: cards, thumbs, the Now box.
 */
export default function KeepOriginal({ src }: { src: string }) {
  const plain = usePlainImages()
  const router = useRouter()
  const [pending, start] = useTransition()
  const [mine, setMine] = useState<boolean | null>(null)
  const [error, setError] = useState('')
  if (!isImageSrc(src)) return null
  const on = mine ?? plain.has(src)

  function toggle() {
    const next = !on
    setMine(next)
    setError('')
    start(async () => {
      try {
        const rest = [...plain].filter((s) => s !== src)
        await updateConfig({ plainImages: next ? [...rest, src] : rest })
        router.refresh()
      } catch {
        setMine(!next)
        setError("Couldn't save. Are you still signed in?")
      }
    })
  }

  return (
    <label className="keep-original">
      <input type="checkbox" checked={on} onChange={toggle} disabled={pending} />
      Show the original image (no speckle)
      <span className="hint">{pending ? 'saving…' : error || 'saves right away'}</span>
    </label>
  )
}
