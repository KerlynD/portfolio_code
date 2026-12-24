'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { updateConfig } from '@/lib/actions/config'
import { bundledSkillIcon, type SkillIcons } from '@/lib/skills'
import ImageField from '@/components/admin/ImageField'
import Modal from '@/components/edit/Modal'
import { useEdit } from '@/components/edit/EditProvider'

/** Upload or link an icon per skill; a blank field goes back to the bundled icon (or the name). */
function SkillIconsModal({ skills, value }: { skills: string[]; value: SkillIcons }) {
  const [icons, setIcons] = useState<SkillIcons>(() => ({ ...value }))
  const [pending, start] = useTransition()
  const [err, setErr] = useState<string | null>(null)
  const { closeModal } = useEdit()
  const router = useRouter()

  function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setErr(null)
    // Keep overrides for skills that still exist and aren't blank.
    const skillIcons = Object.fromEntries(skills.map((s) => [s, icons[s]?.trim() ?? '']).filter(([, v]) => v))
    start(async () => {
      try {
        await updateConfig({ skillIcons })
        router.refresh()
        closeModal()
      } catch {
        setErr('Save failed — are you still signed in?')
      }
    })
  }

  return (
    <Modal title="Skill icons">
      <form className="admin-form skill-icons" onSubmit={onSubmit}>
        <p className="hint">Leave a field blank to use the bundled icon. Skills with neither show their name.</p>
        {skills.map((s) => {
          const bundled = bundledSkillIcon(s)
          const shown = icons[s]?.trim() || bundled
          return (
            <div className="skill-icon-row" key={s}>
              <span className="si-prev">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {shown ? <img src={shown} alt="" /> : <b>{s.slice(0, 3)}</b>}
              </span>
              <ImageField
                label={s}
                value={icons[s] ?? ''}
                onChange={(url) => setIcons((prev) => ({ ...prev, [s]: url }))}
                placeholder={bundled ? `bundled: ${bundled}` : 'no bundled icon: shows the name'}
              />
            </div>
          )
        })}
        {err && <div className="login-err">{err}</div>}
        <div className="admin-actions">
          <button className="btn" type="submit" disabled={pending}>
            {pending ? 'Saving…' : 'Save'}
          </button>
          <button className="btn ghost" type="button" onClick={closeModal}>
            Cancel
          </button>
        </div>
      </form>
    </Modal>
  )
}

/** "✎ Icons" next to the skills menu, in edit mode only. */
export default function SkillIconsButton({ skills, value }: { skills: string[]; value: SkillIcons }) {
  const { editing, openModal } = useEdit()
  if (!editing) return null
  return (
    <button type="button" className="edit-mini" onClick={() => openModal(<SkillIconsModal skills={skills} value={value} />)}>
      ✎ Icons
    </button>
  )
}
