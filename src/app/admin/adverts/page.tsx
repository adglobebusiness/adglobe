import { connection } from 'next/server'
import AdminShell from '@/components/admin/AdminShell'
import AdminAdvertsManager from '@/components/admin/AdminAdvertsManager'
import { requireAdminPage } from '@/lib/admin/requireAdmin'

export const instant = false

export default async function AdminAdvertsPage() {
  await connection()
  const { supabase, profile } = await requireAdminPage()

  const { data: adverts, error } = await supabase
    .from('adverts')
    .select('id,title,details,status,is_sold,is_hidden,country,city,category_id,views,advert_media(kind,storage_path,sort_order)')
    .order('created_at', { ascending: false })

  const normalized = (adverts || []).map((advert) => {
    const media = advert.advert_media?.sort((a: { sort_order: number }, b: { sort_order: number }) => a.sort_order - b.sort_order)[0]
    return {
      id: advert.id,
      title: advert.title,
      details: advert.details,
      status: advert.status,
      is_sold: advert.is_sold,
      is_hidden: advert.is_hidden || false,
      country: advert.country,
      city: advert.city,
      category_id: advert.category_id,
      views: advert.views || 0,
      media: media?.kind === 'photo' ? supabase.storage.from('advert-media').getPublicUrl(media.storage_path).data.publicUrl : null,
    }
  })

  return (
    <AdminShell profileName={profile.full_name || 'Administrator'}>
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-7 sm:py-8">
        <div><p className="text-sm font-bold text-emerald-700">Listing management</p><h1 className="mt-1 text-3xl font-black">Adverts</h1><p className="mt-2 text-base text-zinc-600">Preview, hide or remove adverts across the platform.</p></div>
        {error ? <p className="mt-6 rounded-md border border-red-300 bg-red-50 p-4 font-bold text-red-800" role="alert">Adverts could not be loaded.</p> : <div className="mt-6"><AdminAdvertsManager adverts={normalized} /></div>}
      </div>
    </AdminShell>
  )
}
