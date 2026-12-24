import { parseWin } from '@/lib/format'

/** A hackathon win as a slanted black plate: "★ Hackathon win", the event, the track. */
export default function WinPlate({ hackathon, inline = false }: { hackathon: string; inline?: boolean }) {
  const { event, track } = parseWin(hackathon)
  return (
    <div className={`award${inline ? ' inline' : ''}`}>
      <span className="aw-k">
        <i className="aw-star">★</i> Hackathon win
      </span>
      <b className="aw-e">{event}</b>
      {track && <span className="aw-t">{track}</span>}
    </div>
  )
}
