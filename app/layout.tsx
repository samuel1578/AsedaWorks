import type { Metadata, Viewport } from 'next'
import { DM_Sans } from 'next/font/google'
import './globals.css'
import { SiteHeader } from '@/components/aseda/site-header'
import { SiteFooter } from '@/components/aseda/site-footer'

const dmSans = DM_Sans({ subsets: ['latin'], variable: '--font-dm-sans', display: 'swap' })

export const metadata: Metadata = {
  title: { default: 'AsedaWorks — Temporary Staffing & Permanent Recruitment in Ghana', template: '%s — AsedaWorks' },
  description: 'AsedaWorks connects employers with people for temporary shifts and permanent roles, starting with hospitality in Koforidua and Accra.',
  openGraph: {
    title: 'AsedaWorks — Temporary Staffing & Permanent Recruitment in Ghana',
    description: 'AsedaWorks connects employers with people for temporary shifts and permanent roles, starting with hospitality in Koforidua and Accra.',
    siteName: 'AsedaWorks',
    locale: 'en_GH',
    type: 'website',
  },
  twitter: { card: 'summary' },
}

export const viewport: Viewport = { colorScheme: 'light', themeColor: '#FFFFFF', width: 'device-width', initialScale: 1 }

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en-GH" className="bg-background"><body className={`${dmSans.variable} font-sans antialiased`}><a className="skip-link" href="#main-content">Skip to main content</a><SiteHeader /><main id="main-content">{children}</main><SiteFooter /></body></html>
}
