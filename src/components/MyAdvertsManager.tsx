'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { Eye, Megaphone, Pencil, Trash2, ShoppingBag } from 'lucide-react'

export type ManagedAdvert = {
  id: string
  title: string
  status: string
  is_sold: boolean
  views: number
  expires_at: string | null
  category_id: number | null
  media: string | null
}

export default function MyAdvertsManager({ adverts }: { adverts: ManagedAdvert[] }) {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('all')
  const [message, setMessage] = useState('')

  const filtered = useMemo(() => adverts.filter((advert) => {
    const matchesQuery = advert.title.toLowerCase().includes(query.trim().toLowerCase())
    const derived = advert.is_sold ? 'sold' : advert.expires_at && new Date(advert.expires_at) <= new Date() ? 'expired' : advert.status === 'approved' ? 'active' : 'inactive'
    return matchesQuery && (status === 'all' || derived === status)
  }), [adverts, query, status])

  async function removeAdvert(id: string) {
    if (!window.confirm('Delete this advert permanently?')) return
    const response = await fetch(`/api/adverts/${id}`, { method: 'DELETE' })
    const result = await response.json()
    if (!response.ok) setMessage(result.error || 'The advert could not be deleted.')
    else window.location.reload()
  }

  async function markSold(id: string) {
    const response = await fetch(`/api/adverts/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_sold: true }),
    })
    const result = await response.json()
    if (!response.ok) setMessage(result.error || 'The advert could not be marked as sold.')
    else window.location.reload()
  }

  return (
    <>
      {message && <p className="mb-4 rounded-md border border-red-300 bg-red-50 p-3 font-bold text-red-800" role="alert">{message}</p>}
      <div className="grid gap-3 rounded-lg border border-zinc-200 bg-white p-4 sm:grid-cols-[minmax(0,1fr)_180px]">
        <label className="sr-only" htmlFor="advert-search">Search adverts</label>
        <input id="advert-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search your adverts" className="h-12 rounded-md border border-zinc-300 px-4 text-base" />
        <label className="sr-only" htmlFor="advert-status">Filter by status</label>
        <select id="advert-status" value={status} onChange={(event) => setStatus(event.target.value)} className="h-12 rounded-md border border-zinc-300 px-3 text-base">
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="sold">Sold</option>
          <option value="expired">Expired</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {filtered.length ? (
        <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((advert) => {
            const derived = advert.is_sold ? 'sold' : advert.expires_at && new Date(advert.expires_at) <= new Date() ? 'expired' : advert.status === 'approved' ? 'active' : 'inactive'
            const statusStyle = derived === 'active' ? 'border-emerald-200 bg-emerald-50 text-emerald-900' : derived === 'sold' ? 'border-blue-200 bg-blue-50 text-blue-900' : 'border-zinc-300 bg-zinc-100 text-zinc-800'
            return (
              <article key={advert.id} className="overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-sm">
                {advert.media ? <img src={advert.media} alt="" className="h-44 w-full object-cover" /> : <div className="flex h-44 items-center justify-center bg-emerald-50 text-emerald-800"><Megaphone size={32} /></div>}
                <div className="p-4">
                  <div className="flex items-start justify-between gap-3"><h2 className="line-clamp-2 text-lg font-black">{advert.title}</h2><span className={`shrink-0 rounded-full border px-2 py-1 text-xs font-bold capitalize ${statusStyle}`}>{derived}</span></div>
                  <p className="mt-3 flex items-center gap-2 text-sm font-bold text-zinc-600"><Eye size={16} />{advert.views || 0} views</p>
                  <div className="mt-5 grid grid-cols-2 gap-2">
                    <Link href={`/advertiser/adverts/${advert.id}`} className="flex min-h-11 items-center justify-center gap-2 rounded-md border border-zinc-300 text-sm font-bold"><Megaphone size={17} />View</Link>
                    <Link href={`/advertiser/adverts/${advert.id}/edit`} className="flex min-h-11 items-center justify-center gap-2 rounded-md border border-zinc-300 text-sm font-bold"><Pencil size={17} />Edit</Link>
                    {!advert.is_sold && <button type="button" onClick={() => markSold(advert.id)} className="flex min-h-11 items-center justify-center gap-2 rounded-md border border-blue-300 text-sm font-bold text-blue-900"><ShoppingBag size={17} />Mark sold</button>}
                    <button type="button" onClick={() => removeAdvert(advert.id)} className="flex min-h-11 items-center justify-center gap-2 rounded-md border border-red-300 text-sm font-bold text-red-800"><Trash2 size={17} />Delete</button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      ) : (
        <div className="mt-5 rounded-lg border border-dashed border-zinc-300 bg-white px-5 py-12 text-center"><Megaphone size={32} className="mx-auto text-emerald-700" /><h2 className="mt-3 text-xl font-black">No adverts found</h2><p className="mt-2 text-zinc-600">Try another search or status, or create a new advert.</p><Link href="/advertiser/adverts/new" className="mt-5 inline-flex min-h-12 items-center rounded-md bg-emerald-700 px-5 font-bold text-white">Create Advert</Link></div>
      )}
    </>
  )
}
