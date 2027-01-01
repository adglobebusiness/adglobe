import Link from 'next/link'
import { redirect } from 'next/navigation'
import { connection } from 'next/server'
import { Bookmark } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import SavedAdvertsManager, { type SavedAdvert } from '@/components/SavedAdvertsManager'

export const instant = false

export default async function SavedAdvertsPage() {
  await connection()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/sign-in')
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle()
  if (profile?.role !== 'member') redirect(profile?.role === 'advertiser' ? '/advertiser' : '/sign-in')

  const { data: savedRows, error } = await supabase
    .from('member_saved_adverts')
    .select('saved_at,adverts(id,title,details,price,currency,country,city,status,is_sold,is_hidden,advert_media(kind,storage_path,sort_order))')
    .eq('member_id', user.id)
    .order('saved_at', { ascending: false })

  const adverts: SavedAdvert[] = (savedRows || []).flatMap((row) => {
    const joined = row.adverts
    const advert = Array.isArray(joined) ? joined[0] : joined
    if (!advert || advert.status !== 'approved' || advert.is_sold || advert.is_hidden) return []
    const media = advert.advert_media?.sort((a: { sort_order: number }, b: { sort_order: number }) => a.sort_order - b.sort_order)[0]
    return [{
      id: advert.id,
      title: advert.title,
      details: advert.details,
      price: advert.price ? Number(advert.price) : null,
      currency: advert.currency,
      country: advert.country,
      city: advert.city,
      mediaUrl: media?.kind === 'photo' ? supabase.storage.from('advert-media').getPublicUrl(media.storage_path).data.publicUrl : null,
    }]
  })

  return (
    <main className="min-h-screen bg-[#f4f6f2] text-zinc-950">
      <header className="border-b border-zinc-200 bg-white"><div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-7"><Link href="/member" className="text-2xl font-black text-emerald-800">Amamaza</Link><Link href="/adverts" className="min-h-11 rounded-md border border-emerald-700 px-4 py-2.5 font-bold text-emerald-800">Browse adverts</Link></div></header>
      <div className="mx-auto max-w-7xl px-4 py-7 sm:px-7"><p className="text-sm font-bold text-emerald-700">Your collection</p><h1 className="mt-1 flex items-center gap-3 text-3xl font-black"><Bookmark size={27} />Saved Adverts</h1><p className="mt-2 text-base text-zinc-600">Keep adverts you want to revisit.</p>{error ? <p className="mt-6 rounded-md border border-red-300 bg-red-50 p-4 font-bold text-red-800" role="alert">Saved adverts could not be loaded. Apply the saved adverts migration.</p> : <div className="mt-6"><SavedAdvertsManager adverts={adverts} /></div>}</div>
    </main>
  )
}
