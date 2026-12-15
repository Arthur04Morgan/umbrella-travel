import React from 'react'
import type { Metadata } from 'next'
import './styles.css'

const title = 'Umbrella Corporation — подорожі світом'
const description =
  'Допомагає мандрівникам обрати регіон і країну, запланувати поїздку та залишити відгук у зручному туристичному інтерфейсі.'

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
  ),
  title,
  description,
  icons: { icon: '/favicon.svg' },
  openGraph: {
    title,
    description,
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html data-scroll-behavior="smooth" lang="uk">
      <body className="min-h-screen bg-[#070708] text-white antialiased">
        <div id="root" tabIndex={-1}>
          {children}
        </div>
      </body>
    </html>
  )
}
