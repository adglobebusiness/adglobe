'use client'

import { useState } from 'react'

type Advert = {
  id: string
  title: string
  details: string
  status: 'pending' | 'approved' | 'rejected'
  country: string
  city: string | null
}

export default function AdminAdvertReview({ adverts }: { adverts: Advert[] }) {
  const [items, setItems] = useState(adverts)
  const [loadingId, setLoadingId] = useState('')
  const [message, setMessage] = useState('')

  async function review(id: string, status: 'approved' | 'rejected') {
    setLoadingId(id)
    setMessage('')
    const response = await fetch(`/api/admin/adverts/${id}/status`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    })
    const result = await response.json()
    if (response.ok) {
      setItems((current) => current.filter((item) => item.id !== id))
      setMessage(status === 'approved' ? 'Advert approved and now public.' : 'Advert rejected.')
    } else {
      setMessage(result.error || 'Review could not be completed.')
    }
    setLoadingId('')
  }

  return (
    <section className="mt-6">
      <h2 className="text-xl font-black">Pending advert approvals</h2>
      {message && <p className="mt-3 rounded-md border border-zinc-300 bg-white p-3 font-bold" role="status">{message}</p>}
      {items.length ? <div className="mt-4 grid gap-4">{items.map((advert) => <article key={advert.id} className="rounded-lg border border-zinc-200 bg-white p-5"><h3 className="text-xl font-black">{advert.title}</h3><p className="mt-2 line-clamp-4 text-zinc-700">{advert.details}</p><p className="mt-3 text-sm text-zinc-600">{advert.city ? `${advert.city}, ` : ''}{advert.country}</p><div className="mt-5 flex gap-3"><button disabled={loadingId === advert.id} onClick={() => review(advert.id, 'approved')} className="h-11 rounded-md bg-emerald-700 px-4 font-bold text-white">Approve</button><button disabled={loadingId === advert.id} onClick={() => review(advert.id, 'rejected')} className="h-11 rounded-md border border-red-300 px-4 font-bold text-red-800">Reject</button></div></article>)}</div> : <div className="mt-4 rounded-lg border border-dashed border-zinc-300 bg-white p-8 text-center"><p className="font-bold">No pending adverts</p></div>}
    </section>
  )
}
