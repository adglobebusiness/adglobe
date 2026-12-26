import Link from 'next/link'
import { redirect, notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export const instant = false

export default async function ManageAdvertPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/sign-in')

  const { data: advert } = await supabase
    .from('adverts')
    .select('id,title,details,style,price,currency,country,city,status,rejected_reason,views,created_at,expires_at')
    .eq('id', id)
    .eq('advertiser_id', user.id)
    .maybeSingle()

  if (!advert) notFound()

  const statusLabel = advert.status === 'approved' ? 'Approved' : advert.status === 'rejected' ? 'Rejected' : 'Pending review'

  return (
    <main className="min-h-screen bg-[#f4f6f2]">
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex h-20 max-w-5xl items-center justify-between px-5"><Link href="/advertiser" className="font-bold text-emerald-800">← Back to dashboard</Link><Link href="/advertiser/adverts/new" className="h-11 rounded-md bg-emerald-700 px-4 py-3 font-bold text-white">Create new advert</Link></div>
      </header>
      <div className="mx-auto max-w-5xl px-5 py-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm font-bold text-emerald-700">Advert management</p><h1 className="mt-1 text-3xl font-black">{advert.title}</h1></div><span className="rounded-md border border-zinc-300 bg-white px-3 py-2 font-bold">{statusLabel}</span></div>
        {advert.status === 'approved' && <div className="mb-5"><Link href={`/adverts/${advert.id}`} className="font-bold text-emerald-800 underline">View public advert</Link></div>}
        {advert.status === 'rejected' && advert.rejected_reason && <p className="mb-5 rounded-md border border-red-300 bg-red-50 p-4 text-red-800" role="status">Reason: {advert.rejected_reason}</p>}
        {advert.status === 'pending' && <p className="mb-5 rounded-md border border-amber-300 bg-amber-50 p-4 text-amber-900" role="status">This advert is waiting for admin approval and is not public yet.</p>}
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <article className="rounded-lg border border-zinc-200 bg-white p-5"><h2 className="text-xl font-black">Details</h2><p className="mt-4 whitespace-pre-wrap text-zinc-700">{advert.details}</p></article>
          <aside className="h-fit rounded-lg border border-zinc-200 bg-white p-5"><h2 className="text-xl font-black">Statistics</h2><dl className="mt-4 grid gap-3"><div className="flex justify-between"><dt>Views</dt><dd className="font-bold">{advert.views || 0}</dd></div><div className="flex justify-between"><dt>Price</dt><dd className="font-bold">{advert.price ? `${advert.price} ${advert.currency}` : 'On request'}</dd></div><div className="flex justify-between"><dt>Location</dt><dd className="font-bold">{advert.city ? `${advert.city}, ` : ''}{advert.country}</dd></div></dl></aside>
        </div>
      </div>
    </main>
  )
}
