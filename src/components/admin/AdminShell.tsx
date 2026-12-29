'use client'

import Link from 'next/link'
import {
  Activity,
  Bell,
  FolderTree,
  LayoutDashboard,
  LifeBuoy,
  Megaphone,
  Settings,
  ShieldCheck,
  UserRound,
  Users,
  WalletCards,
  Flag,
} from 'lucide-react'
import LanguageSwitcher from '@/components/LanguageSwitcher'

export default function AdminShell({ children, profileName }: { children: React.ReactNode; profileName: string }) {
  const navItems = [
    { href: '/admin', label: 'Overview', icon: LayoutDashboard },
    { href: '/admin/users', label: 'Users', icon: Users },
    { href: '/admin/adverts', label: 'Adverts', icon: Megaphone },
    { href: '/admin/categories', label: 'Categories', icon: FolderTree },
    { href: '/admin/subscriptions', label: 'Subscriptions', icon: WalletCards },
    { href: '/admin/reports', label: 'Reports', icon: Flag },
    { href: '/admin/support', label: 'Messages & Support', icon: LifeBuoy },
    { href: '/admin/activity', label: 'Activity Log', icon: Activity },
    { href: '/admin/settings', label: 'Settings', icon: Settings },
  ]

  return (
    <main className="min-h-screen bg-[#f4f6f2] text-zinc-950 lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
      <aside className="hidden border-r border-zinc-200 bg-white px-4 py-5 lg:flex lg:flex-col">
        <Link href="/" className="px-2 text-2xl font-black text-emerald-800" aria-label="Amamaza home">Amamaza</Link>
        <p className="mt-1 px-2 text-xs font-bold uppercase text-zinc-500">Admin workspace</p>
        <nav className="mt-7 grid gap-1" aria-label="Admin navigation">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href} className="flex min-h-12 items-center gap-3 rounded-md px-3 text-base font-bold text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950"><item.icon size={20} aria-hidden="true" /><span>{item.label}</span></Link>
          ))}
        </nav>
        <form action="/api/auth/signout" method="post" className="mt-auto border-t border-zinc-200 pt-4">
          <button type="submit" className="flex min-h-12 w-full items-center gap-3 rounded-md px-3 text-left text-base font-bold text-zinc-700 hover:bg-zinc-100"><UserRound size={20} />Log out</button>
        </form>
      </aside>

      <section className="min-w-0 pb-20 lg:pb-0">
        <header className="sticky top-0 z-20 border-b border-zinc-200 bg-white/95 px-4 py-3 backdrop-blur sm:px-7">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
            <div className="min-w-0"><p className="text-sm font-bold text-emerald-700">Administration</p><p className="truncate text-base font-black sm:text-lg">{profileName}</p></div>
            <div className="flex items-center gap-2"><LanguageSwitcher /><button type="button" className="relative flex h-11 w-11 items-center justify-center rounded-md border border-zinc-300" aria-label="Notifications"><Bell size={20} /><span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-amber-500" /></button><span className="hidden h-11 items-center gap-2 rounded-md border border-zinc-300 px-3 text-sm font-bold sm:flex"><ShieldCheck size={18} />Admin</span></div>
          </div>
        </header>
        {children}
      </section>

      <nav className="fixed bottom-0 left-0 right-0 z-30 grid h-16 grid-cols-5 border-t border-zinc-200 bg-white lg:hidden" aria-label="Mobile admin navigation">
        {navItems.slice(0, 5).map((item) => (<Link key={item.href} href={item.href} className="flex min-w-0 flex-col items-center justify-center gap-1 px-1 text-xs font-bold text-zinc-700"><item.icon size={19} /><span className="max-w-full truncate">{item.label === 'Messages & Support' ? 'Support' : item.label}</span></Link>))}
      </nav>
    </main>
  )
}
