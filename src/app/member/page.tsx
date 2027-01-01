import Link from 'next/link'
import { redirect } from 'next/navigation'
import { connection } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { ArrowRight, Bell, Bookmark, Flag, LifeBuoy, MessageCircle, LayoutDashboard, UserRound } from 'lucide-react'
import LanguageSwitcher from '@/components/LanguageSwitcher'
import MemberAdvertCard, { type MemberAdvert } from '@/components/MemberAdvertCard'

export const instant = false

export default async function MemberDashboard() {
  await connection()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/sign-in')
  const { data: profile } = await supabase.from('profiles').select('full_name,country,city,role,language').eq('id', user.id).maybeSingle()
  if (profile?.role === 'advertiser') redirect('/advertiser')

  const advertSelect = 'id,title,details,price,currency,country,city,created_at,advert_media(kind,storage_path,sort_order)'
  const [latestResult, countryResult, interestsResult] = await Promise.all([
    supabase.from('adverts').select(advertSelect).eq('status', 'approved').eq('is_sold', false).eq('is_hidden', false).order('created_at', { ascending: false }).limit(6),
    profile?.country ? supabase.from('adverts').select(advertSelect).eq('status', 'approved').eq('is_sold', false).eq('is_hidden', false).ilike('country', profile.country).order('created_at', { ascending: false }).limit(6) : Promise.resolve({ data: [], error: null }),
    supabase.from('member_category_views').select('category_id,view_count,last_viewed_at').eq('member_id', user.id).order('view_count', { ascending: false }).limit(5),
  ])

  const categoryIds = Array.from(new Set((interestsResult.data || []).map((item) => item.category_id)))
  const suggestedResult = categoryIds.length
    ? await supabase.from('adverts').select(advertSelect).eq('status', 'approved').eq('is_sold', false).eq('is_hidden', false).in('category_id', categoryIds).neq('advertiser_id', user.id).order('created_at', { ascending: false }).limit(6)
    : { data: [], error: null }

  function normalize(adverts: typeof latestResult.data): MemberAdvert[] {
    return (adverts || []).map((advert) => {
      const media = advert.advert_media?.sort((left: { sort_order: number }, right: { sort_order: number }) => left.sort_order - right.sort_order)[0]
      return {
        id: advert.id,
        title: advert.title,
        details: advert.details,
        price: advert.price ? Number(advert.price) : null,
        currency: advert.currency,
        country: advert.country,
        city: advert.city,
        mediaUrl: media?.kind === 'photo' ? supabase.storage.from('advert-media').getPublicUrl(media.storage_path).data.publicUrl : null,
      }
    })
  }

  const latestAdverts = normalize(latestResult.data)
  const countryAdverts = normalize(countryResult.data).filter((item) => !latestAdverts.some((latest) => latest.id === item.id))
  const suggestedAdverts = normalize(suggestedResult.data).filter((item) => !latestAdverts.some((latest) => latest.id === item.id))

  return (
    <main className="min-h-screen bg-[#f4f6f2] text-zinc-950">
      <header className="sticky top-0 z-20 border-b border-zinc-200 bg-white/95 backdrop-blur"><div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-7"><Link href="/" className="text-2xl font-black text-emerald-800">Amamaza</Link><nav className="flex items-center gap-2" aria-label="Member links"><Link href="/adverts" className="hidden min-h-11 items-center px-3 font-bold sm:flex">Browse</Link><Link href="/member/notifications" className="flex min-h-11 items-center gap-2 rounded-md border border-zinc-300 px-3 font-bold"><Bell size={18} /><span className="hidden sm:inline">Notifications</span></Link><Link href="/member/reports" className="flex min-h-11 items-center gap-2 rounded-md border border-zinc-300 px-3 font-bold"><Flag size={18} /><span className="hidden sm:inline">My Reports</span></Link><Link href="/member/settings" className="flex min-h-11 items-center gap-2 rounded-md border border-zinc-300 px-3 font-bold"><UserRound size={18} /><span className="hidden sm:inline">Settings</span></Link><Link href="/support" className="flex min-h-11 items-center gap-2 rounded-md border border-zinc-300 px-3 font-bold"><LifeBuoy size={18} /><span className="hidden sm:inline">Support</span></Link><LanguageSwitcher /><form action="/api/auth/signout" method="post"><button type="submit" className="min-h-11 rounded-md border border-zinc-300 px-3 font-bold">Log out</button></form></nav></div></header>
      <div className="mx-auto max-w-7xl px-4 py-7 sm:px-7 sm:py-9">
        <section className="flex flex-col gap-5 rounded-lg border border-emerald-900/10 bg-emerald-50 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7"><div><p className="text-sm font-bold text-emerald-800">Member home</p><h1 className="mt-1 text-3xl font-black">Welcome{profile?.full_name ? `, ${profile.full_name}` : ''}</h1><p className="mt-2 text-base text-zinc-700">Discover products, services, businesses and people near you.</p></div><div className="grid gap-2"><form action="/api/account/upgrade" method="post"><button type="submit" className="flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-emerald-700 px-5 font-bold text-white">Become a Seller <ArrowRight size={18} /></button></form><p className="text-center text-sm text-zinc-700">Same account · 1,000 RWF/month</p></div></section>

        <section className="mt-8" aria-labelledby="latest-heading"><div className="mb-4 flex items-end justify-between gap-3"><div><p className="text-sm font-bold text-emerald-700">Just published</p><h2 id="latest-heading" className="text-2xl font-black">Latest adverts</h2></div><Link href="/adverts" className="font-bold text-emerald-800 underline underline-offset-4">Browse all</Link></div>{latestAdverts.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{latestAdverts.map((advert) => <MemberAdvertCard key={advert.id} advert={advert} />)}</div> : <p className="rounded-lg border border-dashed border-zinc-300 bg-white p-8 text-center text-zinc-600">No active adverts have been published yet.</p>}</section>

        {suggestedAdverts.length > 0 && <section className="mt-9" aria-labelledby="suggested-heading"><div className="mb-4"><p className="text-sm font-bold text-emerald-700">Based on categories you viewed</p><h2 id="suggested-heading" className="text-2xl font-black">Picked for you</h2></div><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{suggestedAdverts.map((advert) => <MemberAdvertCard key={advert.id} advert={advert} />)}</div></section>}

        {countryAdverts.length > 0 && <section className="mt-9" aria-labelledby="country-heading"><div className="mb-4"><p className="text-sm font-bold text-emerald-700">In {profile?.country}</p><h2 id="country-heading" className="text-2xl font-black">Around your country</h2></div><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{countryAdverts.map((advert) => <MemberAdvertCard key={advert.id} advert={advert} />)}</div></section>}

        <nav className="fixed bottom-0 left-0 right-0 z-30 grid h-16 grid-cols-5 border-t border-zinc-200 bg-white sm:hidden" aria-label="Member navigation"><Link href="/member" className="flex flex-col items-center justify-center gap-1 text-xs font-bold"><LayoutDashboard size={19} />Home</Link><Link href="/adverts" className="flex flex-col items-center justify-center gap-1 text-xs font-bold"><ArrowRight size={19} />Browse</Link><Link href="/member/saved" className="flex flex-col items-center justify-center gap-1 text-xs font-bold"><Bookmark size={19} />Saved</Link><Link href="/member/messages" className="flex flex-col items-center justify-center gap-1 text-xs font-bold"><MessageCircle size={19} />Messages</Link><Link href="/support" className="flex flex-col items-center justify-center gap-1 text-xs font-bold"><LifeBuoy size={19} />Support</Link></nav>
      </div>
    </main>
  )
}
