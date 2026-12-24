'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { updateConfig } from '@/lib/actions/config'
import { usePopoverClose } from './EditAffordance'

type Obj = Record<string, unknown>

/** `pages.home` + base + vals → { pages: { ...base, home: { ...base.home, ...vals } } } */
function nest(objectKey: string, base: Obj, vals: Obj): Obj {
  const [root, ...path] = objectKey.split('.')
  const merge = (obj: Obj, keys: string[]): Obj =>
    keys.length ? { ...obj, [keys[0]]: merge((obj[keys[0]] as Obj) ?? {}, keys.slice(1)) } : { ...obj, ...vals }
  return { [root]: merge(base, path) }
}

export type ConfigField = {
  key: string
  label: string
  value: string
  multiline?: boolean
  /** Starting height of a multiline field, in lines. */
  rows?: number
}

/**
 * Popover form for one or more scalar site-config keys. Saves via updateConfig
 * then refreshes the server tree in place — the panel updates without navigation.
 * With `objectKey`, the fields are properties of that one config object instead,
 * saved over `base` so properties without a field are kept. A dotted key such as
 * `pages.home` edits a nested object; `base` is then the whole top-level object.
 * `extra` keys are saved alongside the fields (e.g. clearing a retired key).
 */
export default function ConfigFieldEditor({
  fields,
  objectKey,
  base = {},
  extra = {},
}: {
  fields: ConfigField[]
  objectKey?: string
  base?: Obj
  extra?: Obj
}) {
  const [vals, setVals] = useState<Record<string, string>>(() =>
    Object.fromEntries(fields.map((f) => [f.key, f.value])),
  )
  const [pending, start] = useTransition()
  const [err, setErr] = useState<string | null>(null)
  const router = useRouter()
  const close = usePopoverClose()

  function set(key: string, v: string) {
    setVals((prev) => ({ ...prev, [key]: v }))
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setErr(null)
    start(async () => {
      try {
        await updateConfig({ ...extra, ...(objectKey ? nest(objectKey, base, vals) : vals) })
        router.refresh()
        close()
      } catch {
        setErr('Save failed — are you still signed in?')
      }
    })
  }

  return (
    <form className="admin-form" onSubmit={onSubmit}>
      {fields.map((f) => (
        <div className="field" key={f.key}>
          <label>{f.label}</label>
          {f.multiline ? (
            <textarea value={vals[f.key]} rows={f.rows} onChange={(e) => set(f.key, e.target.value)} />
          ) : (
            <input value={vals[f.key]} onChange={(e) => set(f.key, e.target.value)} />
          )}
        </div>
      ))}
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
