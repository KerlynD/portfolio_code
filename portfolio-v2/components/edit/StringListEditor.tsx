'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { updateConfig } from '@/lib/actions/config'
import { usePopoverClose } from './EditAffordance'

/** Popover form for a config key holding a list of strings: one item per line. */
export default function StringListEditor({
  configKey,
  label,
  value,
  hint,
}: {
  configKey: string
  label: string
  value: string[]
  hint?: string
}) {
  const [text, setText] = useState(value.join('\n'))
  const [pending, start] = useTransition()
  const [err, setErr] = useState<string | null>(null)
  const router = useRouter()
  const close = usePopoverClose()

  function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setErr(null)
    const items = text.split('\n').map((s) => s.trim()).filter(Boolean)
    start(async () => {
      try {
        await updateConfig({ [configKey]: items })
        router.refresh()
        close()
      } catch {
        setErr('Save failed — are you still signed in?')
      }
    })
  }

  return (
    <form className="admin-form" onSubmit={onSubmit}>
      <div className="field">
        <label>{label} (one per line)</label>
        <textarea rows={6} value={text} onChange={(e) => setText(e.target.value)} />
        {hint && <span className="hint">{hint}</span>}
      </div>
      {err && <div className="login-err">{err}</div>}
      <div className="admin-actions">
        <button className="btn" type="submit" disabled={pending}>
          {pending ? 'Saving…' : 'Save'}
        </button>
        <button className="btn ghost" type="button" onClick={close}>
          Cancel
        </button>
      </div>
    </form>
  )
}
