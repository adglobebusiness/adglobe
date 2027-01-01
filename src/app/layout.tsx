import type { Metadata } from 'next'
import GlobalPreferences from '@/components/GlobalPreferences'
import './globals.css'

export const metadata: Metadata = {
  title: 'Amamaza | Worldwide Advertising',
  description: 'Discover adverts and connect directly with advertisers worldwide.',
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `(function(){try{var t=localStorage.getItem('amamaza-theme')||'system';var d=t==='system'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):t;document.documentElement.dataset.theme=d;document.documentElement.dataset.themeChoice=t}catch(e){}})()` }} />
      </head>
      <body><GlobalPreferences>{children}</GlobalPreferences></body>
    </html>
  )
}
