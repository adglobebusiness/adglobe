'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Bookmark, Trash2 } from 'lucide-react'

export type SavedAdvert = {
  id: string
  title: string
  details: string
  price: number | null
  currency: string
  country: string
  city: string | null
  mediaUrl: string | null
}

export default function SavedAdvertsManager({ adverts }: { adverts: SavedAdvert[] }) {
  const [items, setItems] = useState(adverts)
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState('')

  async function remove(id: string) {
    setBusyId(id)
    setError('')
    const response = await fetch(`/api/member/saved/${id}`, { method: 'DELETE' })
    const result = await response.json()
    if (!response.ok) setError(result.error || 'Advert could not be removed.')
    else setItems((current) => current.filter((item) => item.id !== id))
    setBusyId('')
  }

  if (!items.length) return <div className="rounded-lg border border-dashed border-zinc-300 bg-white px-5 py-12 text-center"><Bookmark size={32} className="mx-auto text-emerald-700" /><h2 className="mt-3 text-xl font-black">No saved adverts</h2><p className="mt-2 text-zinc-600">Browse adverts and save anything you want to revisit.</p><Link href="/adverts" className="mt-5 inline-flex min-h-12 items-center rounded-md bg-emerald-700 px-5 font-bold text-white">Browse adverts</Link></div>

  return <><p className="mb-4 text-base text-zinc-600">{items.length} saved adverts</p>{error && <p className="mb-4 rounded-md border border-red-300 bg-red-50 p-3 font-bold text-red-800" role="alert">{error}</p>}<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{items.map((advert) => <article key={advert.id} className="overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-sm">{advert.mediaUrl ? <img src={advert.mediaUrl} alt="" className="h-48 w-full object-cover" /> : <div className="flex h-48 items-center justify-center bg-emerald-50 text-emerald-900">Amamaza advert</div>}<div className="p-4"><h2 className="line-clamp-2 text-lg font-black">{advert.title}</h2><p className="mt-2 line-clamp-2 text-base text-zinc-700">{advert.details}</p><p className="mt-4 text-lg font-black">{advert.price ? `${advert.price.toLocaleString()} ${advert.currency}` : 'Price on request'}</p><p className="mt-1 text-sm text-zinc-600">{advert.city ? `${advert.city}, ` : ''}{advert.country}</p><div className="mt-4 grid grid-cols-2 gap-2"><Link href={`/adverts/${advert.id}`} className="flex min-h-11 items-center justify-center rounded-md border border-emerald-700 px-3 font-bold text-emerald-800">View advert</Link><button type="button" disabled={busyId === advert.id} onClick={() => remove(advert.id)} className="flex min-h-11 items-center justify-center gap-2 rounded-md border border-zinc-300 px-3 font-bold disabled:opacity-60"><Trash2 size={17} />{busyId === advert.id ? 'Removing...' : 'Remove'}</button></div></div></article>)}</div></>
}
