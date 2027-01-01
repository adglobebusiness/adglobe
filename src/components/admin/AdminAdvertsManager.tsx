'use client'

import { useMemo, useState } from 'react'
import { Eye, Megaphone, EyeOff, Trash2 } from 'lucide-react'

type AdminAdvert = {
  id: string
  title: string
  details: string
  status: 'pending' | 'approved' | 'rejected'
  is_sold: boolean
  is_hidden: boolean
  country: string
  city: string | null
  category_id: number | null
  views: number
  media: string | null
}

export default function AdminAdvertsManager({ adverts }: { adverts: AdminAdvert[] }) {
  const [items, setItems] = useState(adverts)
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('all')
  const [country, setCountry] = useState('all')
  const [message, setMessage] = useState('')
  const [loadingId, setLoadingId] = useState('')

  const countries = useMemo(() => Array.from(new Set(items.map((item) => item.country).filter(Boolean))).sort(), [items])
  const filtered = useMemo(() => items.filter((item) => {
    const matchesQuery = `${item.title} ${item.details}`.toLowerCase().includes(query.toLowerCase())
    const matchesStatus = status === 'all' || (status === 'hidden' ? item.is_hidden : item.status === status)
    const matchesCountry = country === 'all' || item.country === country
    return matchesQuery && matchesStatus && matchesCountry
  }), [items, query, status, country])

  async function action(id: string, action: 'hide' | 'unhide' | 'delete', reason = '') {
    if (action === 'delete' && !window.confirm('Delete this advert permanently?')) return
    if (action === 'hide' && !window.confirm('Hide this advert from public listings?')) return
    setLoadingId(id)
    setMessage('')
    const response = await fetch(`/api/admin/adverts/${id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, reason }),
    })
    const result = await response.json()
    if (!response.ok) setMessage(result.error || 'Advert action failed.')
    else if (action === 'delete') setItems((current) => current.filter((item) => item.id !== id))
    else setItems((current) => current.map((item) => item.id === id ? { ...item, is_hidden: action === 'hide' } : item))
    setLoadingId('')
  }

  return (
    <>
      {message && <p className="mb-4 rounded-md border border-red-300 bg-red-50 p-3 font-bold text-red-800" role="alert">{message}</p>}
      <div className="grid gap-3 rounded-lg border border-zinc-200 bg-white p-4 sm:grid-cols-[minmax(0,1fr)_150px_180px]">
        <label><span className="sr-only">Search adverts</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search title or details" className="h-12 w-full rounded-md border border-zinc-300 px-4" /></label>
        <label><span className="sr-only">Filter status</span><select value={status} onChange={(event) => setStatus(event.target.value)} className="h-12 w-full rounded-md border border-zinc-300 px-3"><option value="all">All status</option><option value="approved">Approved</option><option value="pending">Pending</option><option value="rejected">Rejected</option><option value="hidden">Hidden</option></select></label>
        <label><span className="sr-only">Filter country</span><select value={country} onChange={(event) => setCountry(event.target.value)} className="h-12 w-full rounded-md border border-zinc-300 px-3"><option value="all">All countries</option>{countries.map((item) => <option key={item}>{item}</option>)}</select></label>
      </div>

      {filtered.length ? <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{filtered.map((advert) => <article key={advert.id} className="overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-sm">{advert.media ? <img src={advert.media} alt="" className="h-44 w-full object-cover" /> : <div className="flex h-44 items-center justify-center bg-emerald-50 text-emerald-800"><Megaphone size={32} /></div>}<div className="p-4"><div className="flex items-start justify-between gap-3"><h2 className="line-clamp-2 text-lg font-black">{advert.title}</h2><span className="shrink-0 rounded-full border border-zinc-300 px-2 py-1 text-xs font-bold">{advert.is_hidden ? 'Hidden' : advert.is_sold ? 'Sold' : advert.status}</span></div><p className="mt-2 line-clamp-3 text-sm text-zinc-600">{advert.details}</p><p className="mt-3 text-sm font-bold text-zinc-600">{advert.city ? `${advert.city}, ` : ''}{advert.country} · {advert.views || 0} views</p><div className="mt-5 grid grid-cols-2 gap-2"><a href={`/adverts/${advert.id}`} target="_blank" rel="noreferrer" className="flex min-h-11 items-center justify-center gap-2 rounded-md border border-zinc-300 text-sm font-bold"><Eye size={17} />Preview</a>{advert.is_hidden ? <button type="button" disabled={loadingId === advert.id} onClick={() => action(advert.id, 'unhide')} className="flex min-h-11 items-center justify-center gap-2 rounded-md border border-emerald-300 text-sm font-bold text-emerald-800"><Eye size={17} />Unhide</button> : <button type="button" disabled={loadingId === advert.id} onClick={() => action(advert.id, 'hide')} className="flex min-h-11 items-center justify-center gap-2 rounded-md border border-amber-300 text-sm font-bold text-amber-900"><EyeOff size={17} />Hide</button>}<button type="button" disabled={loadingId === advert.id} onClick={() => action(advert.id, 'delete')} className="col-span-2 flex min-h-11 items-center justify-center gap-2 rounded-md border border-red-300 text-sm font-bold text-red-800"><Trash2 size={17} />Delete advert</button></div></div></article>)}</div> : <div className="mt-5 rounded-lg border border-dashed border-zinc-300 bg-white px-5 py-12 text-center"><Megaphone size={32} className="mx-auto text-emerald-700" /><h2 className="mt-3 text-xl font-black">No adverts found</h2><p className="mt-2 text-zinc-600">Change the search or filters.</p></div>}
    </>
  )
}
