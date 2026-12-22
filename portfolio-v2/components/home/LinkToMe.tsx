'use client'

import { useState } from 'react'

/** An 88×31 button for the site and a copy-link tab. */
export default function LinkToMe({ url, first, last, mascot }: { url: string; first: string; last: string; mascot: string }) {
  const [label, setLabel] = useState('Copy link')
  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
      setLabel('Copied!')
    } catch {
      setLabel(url.replace(/^https?:\/\//, ''))
    }
    setTimeout(() => setLabel('Copy link'), 1600)
  }
  return (
    <div className="box button88">
      <span>Link to me &#9656;</span>
      <a className="b88" href={url} aria-label={`${first} ${last}, 88 by 31 button`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={mascot} alt="" />
        <span>
          {first.toUpperCase()}
          <br />
          <em>{last.toUpperCase()}</em>
        </span>
      </a>
      <button type="button" className="tab" onClick={copy}>
        {label}
      </button>
    </div>
  )
}
