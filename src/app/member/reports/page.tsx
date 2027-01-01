import Link from 'next/link'
import { redirect } from 'next/navigation'
import { connection } from 'next/server'
import { Flag } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'

export const instant = false

export default async function MemberReportsPage() {
  await connection()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/sign-in')
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle()
  if (profile?.role !== 'member') redirect(profile?.role === 'advertiser' ? '/advertiser' : '/sign-in')

  const { data: reports, error } = await supabase
    .from('advert_reports')
    .select('id,advert_id,reason,details,resolved,created_at')
    .eq('reporter_id', user.id)
    .order('created_at', { ascending: false })

  const advertIds = Array.from(new Set((reports || []).map((report) => report.advert_id)))
  const { data: adverts } = advertIds.length
    ? await supabase.from('adverts').select('id,title').in('id', advertIds)
    : { data: [] }
  const advertTitles = new Map((adverts || []).map((advert) => [advert.id, advert.title]))

  return (
    <main className="min-h-screen bg-[#f4f6f2] px-4 py-6 sm:px-7 sm:py-8"><div className="mx-auto max-w-5xl"><div className="flex items-center justify-between gap-3"><div><p className="text-sm font-bold text-emerald-700">Your reports</p><h1 className="mt-1 flex items-center gap-3 text-3xl font-black"><Flag size={27} />My Reports</h1><p className="mt-2 text-base text-zinc-600">Check the status of advert reports you submitted.</p></div><Link href="/member" className="min-h-11 rounded-md border border-emerald-700 px-4 py-2.5 font-bold text-emerald-800">Member home</Link></div>
      {error ? <p className="mt-6 rounded-md border border-red-300 bg-red-50 p-4 font-bold text-red-800" role="alert">Reports could not be loaded.</p> : reports?.length ? <div className="mt-6 grid gap-3">{reports.map((report) => <article key={report.id} className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm"><div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-lg font-black">{advertTitles.get(report.advert_id) || 'Advert no longer available'}</h2><p className="mt-1 text-sm text-zinc-600">Submitted {new Date(report.created_at).toLocaleString()}</p></div><span className={`rounded-full border px-3 py-1 text-sm font-bold ${report.resolved ? 'border-emerald-200 bg-emerald-50 text-emerald-900' : 'border-amber-200 bg-amber-50 text-amber-900'}`}>{report.resolved ? 'Resolved' : 'Under review'}</span></div><p className="mt-4 font-bold">{report.reason}</p>{report.details && <p className="mt-1 whitespace-pre-wrap text-zinc-700">{report.details}</p>}<Link href={`/adverts/${report.advert_id}`} className="mt-4 inline-flex min-h-11 items-center rounded-md border border-zinc-300 px-4 font-bold">View advert</Link></article>)}</div> : <div className="mt-6 rounded-lg border border-dashed border-zinc-300 bg-white px-5 py-12 text-center"><Flag size={30} className="mx-auto text-emerald-700" /><h2 className="mt-3 text-xl font-black">No reports submitted</h2><p className="mt-2 text-zinc-600">Use “Report advert” if you see an issue with a listing.</p><Link href="/adverts" className="mt-5 inline-flex min-h-12 items-center rounded-md bg-emerald-700 px-5 font-bold text-white">Browse adverts</Link></div>}</div></main>
  )
}
