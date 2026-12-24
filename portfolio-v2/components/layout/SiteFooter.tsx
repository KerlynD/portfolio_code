import { getSiteConfig, getPlate, plainLocation } from '@/lib/content'
import { getBuildSha } from '@/lib/build'
import { linkFields, siteLinks } from '@/lib/links'
import { shortName } from '@/lib/site'
import Editable from '@/components/edit/Editable'
import ConfigFieldEditor from '@/components/edit/ConfigFieldEditor'
import FooterPlate from './FooterPlate'

export default async function SiteFooter() {
  const cfg = await getSiteConfig()
  const plate = getPlate(cfg)
  return (
    <FooterPlate
      status={cfg.statusMessage}
      plate={plate}
      links={siteLinks(cfg.links)}
      name={shortName(cfg.name)}
      location={plainLocation(cfg)}
      build={getBuildSha()}
      wrapCopy={(node) => (
        <Editable
          label="Footer plate"
          editor={
            <ConfigFieldEditor
              objectKey="plate"
              base={plate}
              fields={[
                { key: 'type', label: 'Type (big word)', value: plate.type },
                { key: 'element', label: 'Under the type', value: plate.element },
                { key: 'heading', label: 'Heading', value: plate.heading },
                { key: 'micro', label: 'Small print (**word** = bold)', value: plate.micro, multiline: true },
              ]}
            />
          }
        >
          {node}
        </Editable>
      )}
      wrapLinks={(node) => (
        <Editable
          label="Links"
          editor={<ConfigFieldEditor objectKey="links" base={cfg.links} fields={linkFields(cfg.links)} />}
        >
          {node}
        </Editable>
      )}
    />
  )
}
