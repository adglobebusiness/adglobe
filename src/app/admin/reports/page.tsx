import { connection } from 'next/server'
import AdminShell from '@/components/admin/AdminShell'
import AdminReportsManager from '@/components/admin/AdminReportsManager'
import { requireAdminPage } from '@/lib/admin/requireAdmin'

export const instant = false

export default async function AdminReportsPage() {
  await connection()
  const { supabase, profile } = await requireAdminPage()
  const { data: reports, error } = await supabase
    .from('advert_reports')
    .select('id,advert_id,reporter_id,reason,details,resolved,created_at')
    .order('created_at', { ascending: false })

  const advertIds = Array.from(new Set((reports || []).map((item) => item.advert_id)))
  const reporterIds = Array.from(new Set((reports || []).map((item) => item.reporter_id).filter((id): id is string => Boolean(id))))
  const [advertsResult, profilesResult] = await Promise.all([
    advertIds.length ? supabase.from('adverts').select('id,title,country,city').in('id', advertIds) : Promise.resolve({ data: [] }),
    reporterIds.length ? supabase.from('profiles').select('id,full_name').in('id', reporterIds) : Promise.resolve({ data: [] }),
  ])

  const adverts = new Map((advertsResult.data || []).map((item) => [item.id, item]))
  const reporters = new Map((profilesResult.data || []).map((item) => [item.id, item.full_name || 'User']))
  const normalized = (reports || []).map((report) => {
    const advert = adverts.get(report.advert_id)
    return {
      id: report.id,
      advert_id: report.advert_id,
      reason: report.reason,
      details: report.details,
      resolved: report.resolved,
      created_at: report.created_at,
      advert_title: advert?.title || 'Removed advert',
      country: advert?.country || '',
      city: advert?.city || null,
      reporter_name: report.reporter_id ? reporters.get(report.reporter_id) || 'User' : 'Deleted user',
    }
  })

  return (
    <AdminShell profileName={profile.full_name || 'Administrator'}>
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-7 sm:py-8">
        <div><p className="text-sm font-bold text-emerald-700">Trust and safety</p><h1 className="mt-1 text-3xl font-black">Reports</h1><p className="mt-2 text-base text-zinc-600">Review reports about adverts. Admins do not access private buyer-seller chats.</p></div>
        {error ? <p className="mt-6 rounded-md border border-red-300 bg-red-50 p-4 font-bold text-red-800" role="alert">Reports could not be loaded. Apply the admin reports migration.</p> : <div className="mt-6"><AdminReportsManager reports={normalized} /></div>}
      </div>
    </AdminShell>
  )
}
