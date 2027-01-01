import Link from 'next/link'
import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import ReportAdvertButton from '@/components/ReportAdvertButton'
import StartChatButton from '@/components/StartChatButton'
import ReportPaymentButton from '@/components/ReportPaymentButton'
import SaveAdvertButton from '@/components/SaveAdvertButton'

export const instant = false

export default async function AdvertDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const { data: viewerProfile } = user ? await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle() : { data: null }
  const { data: advert } = await supabase
    .from('adverts')
    .select('id,advertiser_id,category_id,title,details,style,price,currency,country,city,map_location,phone,whatsapp,email,payment_number,join_url,status,expires_at,advert_media(id,kind,storage_path,alt_text,sort_order)')
    .eq('id', id)
    .eq('status', 'approved')
    .single()

  if (!advert) notFound()

  if (user && advert.category_id) {
    if (viewerProfile?.role === 'member') {
      const { data: previousView } = await supabase
        .from('member_category_views')
        .select('view_count')
        .eq('member_id', user.id)
        .eq('category_id', advert.category_id)
        .maybeSingle()

      await supabase.from('member_category_views').upsert({
        member_id: user.id,
        category_id: advert.category_id,
        last_viewed_at: new Date().toISOString(),
        view_count: (previousView?.view_count || 0) + 1,
      }, { onConflict: 'member_id,category_id' })
    }
  }

  const { data: savedAdvert } = user && viewerProfile?.role === 'member'
    ? await supabase.from('member_saved_adverts').select('advert_id').eq('member_id', user.id).eq('advert_id', advert.id).maybeSingle()
    : { data: null }

  return (
    <main className="min-h-screen bg-[#f7f8f5] text-zinc-950">
      <header className="border-b border-zinc-200 bg-white"><div className="mx-auto flex h-20 max-w-5xl items-center justify-between px-5"><Link href="/" className="text-2xl font-black text-emerald-800">Amamaza</Link><Link href="/adverts" className="font-bold underline">Browse adverts</Link></div></header>
      <article className="mx-auto max-w-5xl px-5 py-8">
        <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
          <div>
            {advert.advert_media?.length ? <div className="grid gap-3">{advert.advert_media.map((media: { id: string; kind: 'photo' | 'video'; storage_path: string; alt_text: string | null }) => media.kind === 'photo' ? <img key={media.id} src={supabase.storage.from('advert-media').getPublicUrl(media.storage_path).data.publicUrl} alt={media.alt_text || advert.title} className="max-h-[520px] w-full rounded-lg object-cover" /> : <video key={media.id} src={supabase.storage.from('advert-media').getPublicUrl(media.storage_path).data.publicUrl} controls className="max-h-[520px] w-full rounded-lg bg-black" />)}</div> : advert.style !== 'text' ? <div className="flex min-h-72 items-center justify-center rounded-lg border border-zinc-200 bg-emerald-50 text-xl font-bold text-emerald-800">{advert.style === 'photos' ? 'No photos uploaded' : 'No video uploaded'}</div> : null}
            <h1 className="mt-6 text-4xl font-black">{advert.title}</h1>
            <p className="mt-4 whitespace-pre-wrap text-lg leading-8 text-zinc-700">{advert.details}</p>
          </div>
          <aside className="h-fit rounded-lg border border-zinc-200 bg-white p-5">
            <p className="text-2xl font-black">{advert.price ? `${advert.price} ${advert.currency}` : 'Price on request'}</p>
            <p className="mt-2 text-zinc-600">{advert.city ? `${advert.city}, ` : ''}{advert.country}</p>
            {advert.expires_at && <p className="mt-4 text-sm font-bold">Expires {new Date(advert.expires_at).toLocaleDateString()}</p>}
            <div className="mt-5 grid gap-3">
              {advert.phone && <a href={`tel:${advert.phone}`} className="flex h-12 items-center justify-center rounded-md bg-emerald-700 font-bold text-white">Call advertiser</a>}
              {advert.whatsapp && <a href={`https://wa.me/${advert.whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noreferrer" className="flex h-12 items-center justify-center rounded-md border border-emerald-700 font-bold text-emerald-800">WhatsApp</a>}
              {advert.email && <a href={`mailto:${advert.email}`} className="flex h-12 items-center justify-center rounded-md border border-zinc-300 font-bold">Email</a>}
              {advert.join_url && <a href={advert.join_url} target="_blank" rel="noreferrer" className="flex h-12 items-center justify-center rounded-md border border-zinc-300 font-bold">Join</a>}
              {advert.advertiser_id !== user?.id && <StartChatButton advertId={advert.id} />}
              {advert.advertiser_id !== user?.id && (viewerProfile?.role === 'member' || !user) && <SaveAdvertButton advertId={advert.id} initialSaved={Boolean(savedAdvert)} />}
              {advert.advertiser_id !== user?.id && advert.payment_number && <ReportPaymentButton advertId={advert.id} paymentNumber={advert.payment_number} />}
              <ReportAdvertButton advertId={advert.id} />
            </div>
          </aside>
        </div>
      </article>
    </main>
  )
}
