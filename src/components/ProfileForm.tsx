'use client'

import { useState } from 'react'

type Profile = {
  full_name: string
  country: string
  city: string | null
}

export default function ProfileForm({ profile }: { profile: Profile }) {
  const [fullName, setFullName] = useState(profile.full_name)
  const [country, setCountry] = useState(profile.country)
  const [city, setCity] = useState(profile.city || '')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setMessage('')
    const response = await fetch('/api/account/profile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fullName, country, city }),
    })
    const result = await response.json()
    setMessage(response.ok ? 'Profile updated.' : result.error || 'Profile could not be updated.')
    setLoading(false)
  }

  return (
    <form onSubmit={submit} className="mt-5 grid gap-4">
      <label className="grid gap-2 font-bold">Full name<input value={fullName} onChange={(event) => setFullName(event.target.value)} required className="h-12 rounded-md border border-zinc-300 px-4" /></label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-2 font-bold">Country<input value={country} onChange={(event) => setCountry(event.target.value)} required className="h-12 rounded-md border border-zinc-300 px-4" /></label>
        <label className="grid gap-2 font-bold">City<input value={city} onChange={(event) => setCity(event.target.value)} className="h-12 rounded-md border border-zinc-300 px-4" /></label>
      </div>
      {message && <p className="font-bold" role="status">{message}</p>}
      <button disabled={loading} className="h-12 rounded-md bg-emerald-700 px-5 font-bold text-white disabled:opacity-60">{loading ? 'Saving...' : 'Save profile'}</button>
    </form>
  )
}
