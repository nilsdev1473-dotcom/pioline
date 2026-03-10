import type { Metadata, Viewport } from 'next'
import { Plus_Jakarta_Sans } from 'next/font/google'
import './globals.css'

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-jakarta',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Pioline — Gym & Nutrition Companion',
  description: 'Stay consistent with your gym habits and nutrition goals. Camera-first food logging, macro tracking, and weekly prep planning.',
  keywords: ['nutrition tracker', 'gym tracker', 'calorie counter', 'meal prep', 'macro tracker'],
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Pioline',
  },
  openGraph: {
    title: 'Pioline — Gym & Nutrition Companion',
    description: 'Camera-first fitness companion. Track food, log workouts, hit your macros.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Pioline',
    description: 'Camera-first gym + nutrition companion',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  viewportFit: 'cover',
  themeColor: '#F7F7F5',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={jakarta.variable}>
      <body className="font-sans">{children}</body>
    </html>
  )
}
