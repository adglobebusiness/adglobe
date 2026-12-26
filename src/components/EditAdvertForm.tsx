'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

type Advert = {
  id: string
  title: string
  details: string
  country: string
  city: string | null
  price: number | null
}

export default function EditAdvertForm({ advert }: { advert: Advert }) {
  const router = useRouter()
  const [title, setTitle] = useState(advert.title)
  const [details, setDetails] = useState(advert.details)
  const [country, setCountry] = useState(advert.country)
  const [city, setCity] = useState(advert.city || '')
  const [price, setPrice] = useState(advert.price?.toString() || '')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setMessage('')
    const response = await fetch(`/api/adverts/${advert.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, details, country, city, price: price ? Number(price) : null }),
    })
    const result = await response.json()
    if (response.ok) router.push(`/advertiser/adverts/${advert.id}`)
    else setMessage(result.error || 'The advert could not be updated.')
    setLoading(false)
  }

  return (
    <form onSubmit={submit} className="mt-6 grid gap-4 rounded-lg border border-zinc-200 bg-white p-5">
      <label className="grid gap-2 font-bold">Title<input value={title} onChange={(event) => setTitle(event.target.value)} minLength={3} maxLength={120} required className="h-12 rounded-md border border-zinc-300 px-4" /></label>
      <label className="grid gap-2 font-bold">Details<textarea value={details} onChange={(event) => setDetails(event.target.value)} minLength={10} maxLength={3000} required rows={6} className="rounded-md border border-zinc-300 p-4" /></label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-2 font-bold">Country<input value={country} onChange={(event) => setCountry(event.target.value)} required className="h-12 rounded-md border border-zinc-300 px-4" /></label>
        <label className="grid gap-2 font-bold">City<input value={city} onChange={(event) => setCity(event.target.value)} className="h-12 rounded-md border border-zinc-300 px-4" /></label>
      </div>
      <label className="grid gap-2 font-bold">Price (RWF, optional)<input value={price} onChange={(event) => setPrice(event.target.value)} inputMode="decimal" className="h-12 rounded-md border border-zinc-300 px-4" /></label>
      {message && <p className="text-red-800" role="alert">{message}</p>}
      <button disabled={loading} className="h-12 rounded-md bg-emerald-700 px-5 font-bold text-white">{loading ? 'Saving...' : 'Save changes'}</button>
    </form>
  )
}
