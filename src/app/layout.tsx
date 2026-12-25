import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Amamaza | Worldwide Advertising',
  description: 'Discover adverts and connect directly with advertisers worldwide.',
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  )
}
