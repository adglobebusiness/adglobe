import Link from 'next/link'
import { redirect } from 'next/navigation'
import { Eye, MessageCircle, ShoppingBag, CalendarDays, Plus, LayoutDashboard, Megaphone, WalletCards, UserRound } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import ProfileForm from '@/components/ProfileForm'

export const instant = false

const stats = [
  { label: 'Advert views', value: '0', icon: Eye },
  { label: 'Chats', value: '0', icon: MessageCircle },
  { label: 'Sales', value: '0', icon: ShoppingBag },
  { label: 'Subscription days', value: '—', icon: CalendarDays },
]

export default async function AdvertiserDashboard() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/sign-in')

  const { data: profile } = await supabase
    .from('profiles').select('full_name,country,city,role').eq('id', user.id).maybeSingle()
  if (profile?.role !== 'advertiser' && profile?.role !== 'admin' && user.user_metadata.role !== 'advertiser') {
    redirect('/member')
  }

  const { data: adverts } = await supabase
    .from('adverts').select('id,title,status,views,created_at').eq('advertiser_id', user.id).order('created_at', { ascending: false }).limit(6)

  return (
    <main className="min-h-screen bg-[#f4f6f2] text-zinc-950 lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="hidden border-r border-zinc-200 bg-white p-5 lg:flex lg:flex-col">
        <Link href="/" className="text-2xl font-black text-emerald-800">Amamaza</Link>
        <nav className="mt-10 grid gap-2" aria-label="Advertiser navigation">
          <Link href="/advertiser" className="flex h-12 items-center gap-3 rounded-md bg-emerald-50 px-3 font-bold text-emerald-900"><LayoutDashboard size={20} />Overview</Link>
          <Link href="/advertiser/adverts/new" className="flex h-12 items-center gap-3 rounded-md px-3 font-bold hover:bg-zinc-100"><Megaphone size={20} />My adverts</Link>
          <Link href="/adverts" className="flex h-12 items-center gap-3 rounded-md px-3 font-bold hover:bg-zinc-100"><MessageCircle size={20} />Chats</Link>
          <Link href="/advertiser" className="flex h-12 items-center gap-3 rounded-md px-3 font-bold hover:bg-zinc-100"><WalletCards size={20} />Payments</Link>
          <Link href="#profile" className="flex h-12 items-center gap-3 rounded-md px-3 font-bold hover:bg-zinc-100"><UserRound size={20} />Profile</Link>
          {(profile?.role === 'admin' || user.user_metadata.role === 'admin') && <Link href="/admin" className="flex h-12 items-center gap-3 rounded-md px-3 font-bold text-emerald-800 hover:bg-emerald-50"><LayoutDashboard size={20} />Admin panel</Link>}
          <form action="/api/auth/signout" method="post" className="mt-auto"><button type="submit" className="h-12 w-full rounded-md border border-zinc-300 px-3 text-left font-bold hover:bg-zinc-100">Log out</button></form>
        </nav>
      </aside>

      <section className="pb-24 lg:pb-8">
        <header className="border-b border-zinc-200 bg-white px-5 py-5 sm:px-8"><div className="mx-auto flex max-w-6xl items-center justify-between"><div><p className="text-sm font-bold text-emerald-700">Advertiser dashboard</p><h1 className="mt-1 text-3xl font-black">Overview</h1></div><Link href="/advertiser/adverts/new" className="flex h-12 items-center gap-2 rounded-md bg-emerald-700 px-4 font-bold text-white"><Plus size={20} />Post advert</Link></div></header>
        <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => (
              <article key={stat.label} className="rounded-lg border border-zinc-200 bg-white p-5"><stat.icon className="text-emerald-700" size={22} /><p className="mt-5 text-sm font-bold text-zinc-600">{stat.label}</p><p className="mt-1 text-3xl font-black">{stat.value}</p></article>
            ))}
          </div>
          <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_320px]">
            <section className="rounded-lg border border-zinc-200 bg-white p-5"><div className="flex items-center justify-between"><h2 className="text-xl font-black">Recent adverts</h2><Link href="/advertiser/adverts/new" className="font-bold text-emerald-800 underline">Create</Link></div>{adverts?.length ? <div className="mt-5 grid gap-3">{adverts.map((advert) => <article key={advert.id} className="flex items-center justify-between rounded-md border border-zinc-200 p-4"><div><p className="font-bold">{advert.title}</p><p className="mt-1 text-sm text-zinc-600">{advert.status} · {advert.views || 0} views</p></div><Link href={`/advertiser/adverts/${advert.id}`} className="font-bold text-emerald-800 underline">Manage</Link></article>)}</div> : <div className="mt-5 rounded-md border border-dashed border-zinc-300 p-8 text-center"><p className="font-bold">No adverts yet</p><p className="mt-2 text-zinc-600">Create your first advert and submit it for approval.</p></div>}</section>
            <aside className="h-fit rounded-lg border border-zinc-200 bg-white p-5"><h2 className="text-xl font-black">Subscription</h2><p className="mt-3 text-zinc-600">No active subscription.</p><Link href="/advertiser" className="mt-5 flex h-12 items-center justify-center rounded-md border border-emerald-700 font-bold text-emerald-800">View plans</Link></aside>
          </div>
          {profile && <section id="profile" className="mt-6 rounded-lg border border-zinc-200 bg-white p-5"><h2 className="text-xl font-black">Profile</h2><ProfileForm profile={profile} /></section>}
        </div>
      </section>

      <nav className="fixed bottom-0 left-0 right-0 grid h-16 grid-cols-4 border-t border-zinc-200 bg-white lg:hidden" aria-label="Mobile advertiser navigation"><Link href="/advertiser" className="flex flex-col items-center justify-center gap-1 text-xs font-bold"><LayoutDashboard size={20} />Overview</Link><Link href="/advertiser/adverts/new" className="flex flex-col items-center justify-center gap-1 text-xs font-bold"><Megaphone size={20} />Adverts</Link><Link href="/adverts" className="flex flex-col items-center justify-center gap-1 text-xs font-bold"><MessageCircle size={20} />Chats</Link><Link href="#profile" className="flex flex-col items-center justify-center gap-1 text-xs font-bold"><UserRound size={20} />Profile</Link></nav>
    </main>
  )
}
