'use client'

import { useRouter } from 'next/navigation'

/** "Links & friends" drop-down: picking one goes there (external links open a new tab). */
export default function FriendsSelect({ label, options }: { label: string; options: { label: string; href: string }[] }) {
  const router = useRouter()
  return (
    <div className="friends">
      <label htmlFor="friends">{label} &#9656;</label>
      <select
        id="friends"
        value=""
        onChange={(e) => {
          const v = e.target.value
          if (!v) return
          if (/^https?:/.test(v)) window.open(v, '_blank', 'noopener')
          else if (v.startsWith('mailto:')) window.location.href = v
          else router.push(v)
        }}
      >
        <option value="">Please visit&hellip;</option>
        {options.map((o) => (
          <option key={o.label + o.href} value={o.href}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  )
}
