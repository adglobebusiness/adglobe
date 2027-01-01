import Link from 'next/link'
import { redirect } from 'next/navigation'
import { connection } from 'next/server'
import { Eye, Megaphone, Plus, ShoppingBag } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import AdvertiserShell from '@/components/dashboard/AdvertiserShell'

export const instant = false


export default async function AdvertiserDashboard() {
  await connection()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/sign-in')

  const { data: profile } = await supabase
    .from('profiles').select('full_name,business_name,country,city,role').eq('id', user.id).maybeSingle()
  if (profile?.role !== 'advertiser' && profile?.role !== 'admin' && user.user_metadata.role !== 'advertiser') {
    redirect('/member')
  }

  const { data: adverts } = await supabase
    .from('adverts').select('id,title,status,is_sold,views,created_at,advert_media(id,kind,storage_path,sort_order)').eq('advertiser_id', user.id).order('created_at', { ascending: false }).limit(6)

  const { data: subscriptions } = await supabase
    .from('advertiser_subscriptions')
    .select('status,expires_at')
    .eq('advertiser_id', user.id)
    .order('created_at', { ascending: false })
  const currentSubscription = subscriptions?.find((item) => item.status === 'active' && item.expires_at && new Date(item.expires_at) > new Date())
  const pendingSubscription = subscriptions?.find((item) => item.status === 'pending')
  const expiredSubscription = subscriptions?.find((item) => item.status === 'expired' || (item.status === 'active' && item.expires_at && new Date(item.expires_at) <= new Date()))

  const activeAdverts = adverts?.filter((advert) => advert.status === 'approved' && !advert.is_sold).length || 0
  const totalViews = adverts?.reduce((total, advert) => total + (advert.views || 0), 0) || 0
  const salesCount = adverts?.filter((advert) => advert.is_sold).length || 0
  const stats = [
    { label: 'Active adverts', value: String(activeAdverts), icon: Megaphone },
    { label: 'Total views', value: totalViews.toLocaleString(), icon: Eye },
    { label: 'Sold adverts', value: String(salesCount), icon: ShoppingBag },
  ]

  return (
    <AdvertiserShell profileName={profile?.business_name || profile?.full_name || user.email?.split('@')[0] || 'Advertiser'}>
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-7 sm:py-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-bold text-emerald-700">Dashboard overview</p>
            <h1 className="mt-1 text-3xl font-black tracking-tight">Seller overview</h1>
            <p className="mt-2 max-w-xl text-base text-zinc-600">Track your adverts, views and advertising activity.</p>
          </div>
          <Link href="/advertiser/adverts/new" className="flex min-h-12 items-center justify-center gap-2 rounded-md bg-emerald-700 px-5 font-bold text-white shadow-sm hover:bg-emerald-800"><Plus size={20} />Create Advert</Link>
        </div>

        <div className="mt-7 grid gap-4 sm:grid-cols-3">
          {stats.map((stat) => (
            <article key={stat.label} className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between"><stat.icon size={22} className="text-emerald-700" /><span className="rounded-full bg-emerald-50 px-2 py-1 text-xs font-bold text-emerald-800">Live</span></div>
              <p className="mt-5 text-sm font-bold text-zinc-600">{stat.label}</p>
              <p className="mt-1 text-3xl font-black text-zinc-950">{stat.value}</p>
            </article>
          ))}
        </div>

        <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
          <section className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm" aria-labelledby="recent-adverts-heading">
            <div className="flex items-center justify-between gap-3"><h2 id="recent-adverts-heading" className="text-xl font-black">Recent adverts</h2><Link href="/advertiser/adverts" className="text-sm font-bold text-emerald-800 underline underline-offset-4">View all</Link></div>
            {adverts?.length ? (
              <div className="mt-5 grid gap-3">
                {adverts.map((advert) => {
                  const media = advert.advert_media?.[0]
                  const imageUrl = media?.kind === 'photo' ? supabase.storage.from('advert-media').getPublicUrl(media.storage_path).data.publicUrl : null
                  return (
                    <article key={advert.id} className="flex items-center gap-4 rounded-lg border border-zinc-200 p-3">
                      {imageUrl ? <img src={imageUrl} alt="" className="h-16 w-16 shrink-0 rounded-md object-cover" /> : <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-md bg-emerald-50 text-emerald-800"><Megaphone size={22} /></div>}
                      <div className="min-w-0 flex-1"><p className="truncate font-bold text-zinc-950">{advert.title}</p><p className="mt-1 text-sm text-zinc-600">{advert.is_sold ? 'Sold' : advert.status === 'approved' ? 'Active' : 'Inactive'} · {advert.views || 0} views</p></div>
                      <Link href={`/advertiser/adverts/${advert.id}`} className="min-h-11 rounded-md border border-zinc-300 px-3 py-2.5 text-sm font-bold">Manage</Link>
                    </article>
                  )
                })}
              </div>
            ) : (
              <div className="mt-5 rounded-lg border border-dashed border-zinc-300 px-5 py-10 text-center"><Megaphone size={28} className="mx-auto text-emerald-700" /><p className="mt-3 font-black">No adverts yet</p><p className="mt-2 text-base text-zinc-600">Publish your first advert for buyers to find.</p><Link href="/advertiser/adverts/new" className="mt-5 inline-flex min-h-12 items-center rounded-md bg-emerald-700 px-5 font-bold text-white">Create Advert</Link></div>
            )}
          </section>

          <aside className="grid gap-4">
            <section className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm"><h2 className="text-lg font-black">Subscription</h2><div className={`mt-4 rounded-md border p-4 ${currentSubscription ? 'border-emerald-200 bg-emerald-50' : pendingSubscription ? 'border-amber-200 bg-amber-50' : 'border-zinc-300 bg-zinc-50'}`}><p className="font-bold">{currentSubscription ? 'Active' : pendingSubscription ? 'Payment pending verification' : expiredSubscription ? 'Expired' : 'Not subscribed'}</p><p className="mt-1 text-sm">{currentSubscription?.expires_at ? `Expires ${new Date(currentSubscription.expires_at).toLocaleDateString()}` : pendingSubscription ? 'Your submitted payment is being checked.' : 'Advertising requires a verified monthly subscription.'}</p></div><Link href="/advertiser/subscription" className="mt-4 flex min-h-12 items-center justify-center rounded-md border border-emerald-700 font-bold text-emerald-800">View subscription</Link></section>
            <section className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm"><h2 className="text-lg font-black">Quick actions</h2><div className="mt-4 grid gap-2"><Link href="/advertiser/adverts/new" className="min-h-12 rounded-md border border-zinc-300 px-4 py-3 font-bold">Create a new advert</Link><Link href="/advertiser/messages" className="min-h-12 rounded-md border border-zinc-300 px-4 py-3 font-bold">Open messages</Link></div></section>
          </aside>
        </div>
      </div>
    </AdvertiserShell>
  )
}
