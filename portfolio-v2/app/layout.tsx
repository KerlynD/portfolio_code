import type { Metadata } from 'next'
import { Archivo, Courier_Prime, Oswald, Unbounded, VT323 } from 'next/font/google'
import { Analytics } from '@vercel/analytics/react'
import { getSiteConfig } from '@/lib/content'
import { getSiteImages } from '@/lib/images'
import { isAdmin } from '@/lib/session'
import { getSiteUrl, shortName } from '@/lib/site'
import EditProvider from '@/components/edit/EditProvider'
import EditToolbar from '@/components/edit/EditToolbar'
import { PlainImagesProvider } from '@/components/cutup/PlainImages'
import './globals.css'
import './cutup.css'
import './home.css'
import './pages.css'
import './edit.css'

// Self-hosted at build time; cutup.css reads these through --wide, --ui, --cond, --type and --pix.
const unbounded = Unbounded({ subsets: ['latin'], weight: '900', variable: '--font-unbounded', display: 'swap' })
const archivo = Archivo({ subsets: ['latin'], axes: ['wdth'], variable: '--font-archivo', display: 'swap' })
const oswald = Oswald({ subsets: ['latin'], variable: '--font-oswald', display: 'swap' })
const courier = Courier_Prime({ subsets: ['latin'], weight: ['400', '700'], variable: '--font-courier', display: 'swap' })
const vt323 = VT323({ subsets: ['latin'], weight: '400', variable: '--font-vt323', display: 'swap' })
const fontVars = [unbounded, archivo, oswald, courier, vt323].map((f) => f.variable).join(' ')

export async function generateMetadata(): Promise<Metadata> {
  const siteConfig = await getSiteConfig()
  const title = `${shortName(siteConfig.name)} | ${siteConfig.title}`
  return {
    metadataBase: new URL(getSiteUrl()),
    title,
    description: siteConfig.bio,
    keywords: ['Software Engineer', 'Backend', 'Distributed Systems', 'Go', 'Python', 'Datadog', 'Google Cloud'],
    authors: [{ name: siteConfig.name }],
    openGraph: {
      title,
      description: siteConfig.bio,
      type: 'website',
    },
  }
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [admin, siteConfig] = await Promise.all([isAdmin(), getSiteConfig()])
  const images = getSiteImages(siteConfig)
  const rawPlain: unknown = siteConfig.plainImages
  const plainImages = Array.isArray(rawPlain) ? rawPlain.filter((s): s is string => typeof s === 'string') : []
  return (
    <html lang="en" className={fontVars}>
      <head>
        <link rel="icon" href={images.favicon} />
      </head>
      <body>
        <PlainImagesProvider list={plainImages}>
          {admin ? (
            <EditProvider>
              {children}
              <EditToolbar images={images} />
            </EditProvider>
          ) : (
            children
          )}
        </PlainImagesProvider>
        <Analytics />
      </body>
    </html>
  )
}
