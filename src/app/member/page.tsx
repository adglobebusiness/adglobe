import Link from 'next/link'
import { Bookmark, MessageCircle, UserRound, LayoutDashboard } from 'lucide-react'

export const instant = false

export default function MemberDashboard() {
  return (
    <main className="min-h-screen bg-[#f4f6f2]">
      <header className="border-b border-zinc-200 bg-white"><div className="mx-auto flex h-20 max-w-6xl items-center justify-between px-5 sm:px-8"><Link href="/" className="text-2xl font-black text-emerald-800">Amamaza</Link><form action="/api/account/upgrade" method="post"><button type="submit" className="h-11 rounded-md bg-emerald-700 px-4 font-bold text-white">Start advertising</button></form></div></header>
      <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8">
        <h1 className="text-3xl font-black">Member dashboard</h1>
        <nav className="mt-6 grid gap-3 sm:grid-cols-3" aria-label="Member navigation">
          <Link href="/member" className="flex min-h-32 flex-col justify-end rounded-lg border border-zinc-200 bg-white p-5 font-bold"><LayoutDashboard className="mb-4 text-emerald-700" />Overview</Link>
          <Link href="/adverts" className="flex min-h-32 flex-col justify-end rounded-lg border border-zinc-200 bg-white p-5 font-bold"><Bookmark className="mb-4 text-emerald-700" />Saved adverts</Link>
          <Link href="/adverts" className="flex min-h-32 flex-col justify-end rounded-lg border border-zinc-200 bg-white p-5 font-bold"><MessageCircle className="mb-4 text-emerald-700" />Chats</Link>
        </nav>
        <section className="mt-6 rounded-lg border border-zinc-200 bg-white p-6"><div className="flex items-center gap-3"><UserRound className="text-emerald-700" /><h2 className="text-xl font-black">Profile</h2></div><p className="mt-3 text-zinc-600">Manage your account details and advertising preferences.</p></section>
      </div>
    </main>
  )
}
