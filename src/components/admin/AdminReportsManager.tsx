'use client'

import { useMemo, useState } from 'react'
import { Eye, Flag, EyeOff, Check } from 'lucide-react'

type Report = {
  id: string
  advert_id: string
  reason: string
  details: string | null
  resolved: boolean
  created_at: string
  advert_title: string
  country: string
  city: string | null
  reporter_name: string
}

export default function AdminReportsManager({ reports }: { reports: Report[] }) {
  const [items, setItems] = useState(reports)
  const [filter, setFilter] = useState('open')
  const [message, setMessage] = useState('')
  const [busyId, setBusyId] = useState('')
  const filtered = useMemo(() => items.filter((item) => filter === 'all' || (filter === 'open' ? !item.resolved : item.resolved)), [items, filter])

  async function review(report: Report, action: 'resolve' | 'hide_advert') {
    const confirmText = action === 'hide_advert' ? 'Hide the reported advert from public listings and resolve this report?' : 'Mark this report as resolved?'
    if (!window.confirm(confirmText)) return
    setBusyId(report.id)
    setMessage('')
    const response = await fetch(`/api/admin/reports/${report.id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action }),
    })
    const result = await response.json()
    if (!response.ok) setMessage(result.error || 'Report action failed.')
    else setItems((current) => current.map((item) => item.id === report.id ? { ...item, resolved: true } : item))
    setBusyId('')
  }

  return (
    <>
      {message && <p className="mb-4 rounded-md border border-red-300 bg-red-50 p-3 font-bold text-red-800" role="alert">{message}</p>}
      <div className="grid gap-3 rounded-lg border border-zinc-200 bg-white p-4 sm:grid-cols-[minmax(0,1fr)_200px]"><p className="flex items-center gap-2 font-bold text-zinc-700"><Flag size={18} />User-submitted advert reports</p><label><span className="sr-only">Filter reports</span><select value={filter} onChange={(event) => setFilter(event.target.value)} className="h-12 w-full rounded-md border border-zinc-300 px-3"><option value="open">Open reports</option><option value="resolved">Resolved</option><option value="all">All reports</option></select></label></div>
      {filtered.length ? <div className="mt-5 grid gap-4">{filtered.map((report) => <article key={report.id} className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm"><div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"><div><p className="text-sm font-bold text-amber-800">{report.reason}</p><h2 className="mt-1 text-lg font-black">{report.advert_title || 'Removed advert'}</h2><p className="mt-1 text-sm text-zinc-600">Reported by {report.reporter_name || 'User'} · {report.city ? `${report.city}, ` : ''}{report.country} · {new Date(report.created_at).toLocaleString()}</p>{report.details && <p className="mt-3 whitespace-pre-wrap text-base text-zinc-700">{report.details}</p>}</div><a href={`/adverts/${report.advert_id}`} target="_blank" rel="noreferrer" className="flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-md border border-zinc-300 px-4 font-bold"><Eye size={18} />Preview advert</a></div>{!report.resolved && <div className="mt-5 flex flex-wrap gap-3"><button type="button" disabled={busyId === report.id} onClick={() => review(report, 'resolve')} className="flex min-h-11 items-center gap-2 rounded-md bg-emerald-700 px-4 font-bold text-white"><Check size={18} />Resolve</button><button type="button" disabled={busyId === report.id} onClick={() => review(report, 'hide_advert')} className="flex min-h-11 items-center gap-2 rounded-md border border-amber-300 px-4 font-bold text-amber-900"><EyeOff size={18} />Hide advert & resolve</button></div>}<p className="mt-4 text-sm font-bold text-zinc-600">Status: {report.resolved ? 'Resolved' : 'Open'}</p></article>)}</div> : <div className="mt-5 rounded-lg border border-dashed border-zinc-300 bg-white px-5 py-12 text-center"><Flag size={30} className="mx-auto text-emerald-700" /><h2 className="mt-3 text-xl font-black">No {filter === 'all' ? '' : `${filter} `}reports</h2><p className="mt-2 text-zinc-600">Advert reports will appear here for review.</p></div>}
    </>
  )
}
