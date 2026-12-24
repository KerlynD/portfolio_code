import { getSiteConfig, getTickerItems } from '@/lib/content'
import { getSiteImages } from '@/lib/images'
import { shortName } from '@/lib/site'
import Editable from '@/components/edit/Editable'
import StringListEditor from '@/components/edit/StringListEditor'
import TopBar, { type PageKey } from './TopBar'
import Ticker from './Ticker'

export type { PageKey }

export default async function SiteHeader({ active }: { active?: PageKey }) {
  const cfg = await getSiteConfig()
  return (
    <>
      <TopBar active={active} name={shortName(cfg.name)} icon={getSiteImages(cfg).favicon} />
      <Editable
        label="Ticker"
        editor={
          <StringListEditor
            configKey="ticker"
            label="Ticker items"
            value={Array.isArray(cfg.ticker) ? cfg.ticker : []}
            hint="They run after the live items (now, status, reading), which come from the profile fields."
          />
        }
      >
        <Ticker items={getTickerItems(cfg)} />
      </Editable>
    </>
  )
}
