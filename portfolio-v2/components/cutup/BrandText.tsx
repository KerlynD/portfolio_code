import { Fragment } from 'react'

// Google's logo letters: G o o g l e. The yellow is Google's darker brand yellow, which reads on the grey page.
const GOOGLE = ['#4285f4', '#ea4335', '#f9ab00', '#4285f4', '#34a853', '#ea4335']

/** Text with any "Google" in it lettered in Google's colours; everything else stays as is. */
export default function BrandText({ text }: { text: string }) {
  const parts = text.split(/(\bgoogle\b)/i)
  return (
    <>
      {parts.map((part, i) =>
        /^google$/i.test(part) ? (
          <span className="brand-google" key={i}>
            {[...part].map((ch, j) => (
              <span key={j} style={{ color: GOOGLE[j] }}>
                {ch}
              </span>
            ))}
          </span>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  )
}
