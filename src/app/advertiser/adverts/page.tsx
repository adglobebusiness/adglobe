import Link from 'next/link'
import { redirect } from 'next/navigation'
import { connection } from 'next/server'
import { Plus } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import AdvertiserShell from '@/components/dashboard/AdvertiserShell'
import MyAdvertsManager, { ManagedAdvert } from '@/components/MyAdvertsManager'

export const instant = false

export default async function MyAdvertsPage() {
  await connection()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/sign-in')

  const { data: profile } = await supabase
    .from('profiles').select('full_name,role').eq('id', user.id).maybeSingle()
  if (profile?.role !== 'advertiser' && profile?.role !== 'admin' && user.user_metadata.role !== 'advertiser') {
    redirect('/member')
  }

  const { data: adverts, error } = await supabase
    .from('adverts')
    .select('id,title,status,is_sold,views,expires_at,category_id,advert_media(kind,storage_path,sort_order)')
    .eq('advertiser_id', user.id)
    .order('created_at', { ascending: false })

  const managedAdverts: ManagedAdvert[] = (adverts || []).map((advert) => {
    const media = advert.advert_media?.sort((a: { sort_order: number }, b: { sort_order: number }) => a.sort_order - b.sort_order)[0]
    return {
      id: advert.id,
      title: advert.title,
      status: advert.status,
      is_sold: advert.is_sold,
      views: advert.views || 0,
      expires_at: advert.expires_at,
      category_id: advert.category_id,
      media: media?.kind === 'photo' ? supabase.storage.from('advert-media').getPublicUrl(media.storage_path).data.publicUrl : null,
    }
  })

  return (
    <AdvertiserShell profileName={profile?.full_name || user.email?.split('@')[0] || 'Advertiser'}>
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-7 sm:py-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div><p className="text-sm font-bold text-emerald-700">Listing management</p><h1 className="mt-1 text-3xl font-black">My Adverts</h1><p className="mt-2 text-base text-zinc-600">View, edit, sold status and remove your listings.</p></div>
          <Link href="/advertiser/adverts/new" className="flex min-h-12 items-center justify-center gap-2 rounded-md bg-emerald-700 px-5 font-bold text-white"><Plus size={20} />Create Advert</Link>
        </div>
        {error ? <p className="mt-6 rounded-md border border-red-300 bg-red-50 p-4 font-bold text-red-800" role="alert">Adverts could not be loaded. Please refresh or try again.</p> : <div className="mt-6"><MyAdvertsManager adverts={managedAdverts} /></div>}
      </div>
    </AdvertiserShell>
  )
}
