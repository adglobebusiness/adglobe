'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

export default function AdvertOwnerControls({ advertId }: { advertId: string }) {
  const router = useRouter()
  const [message, setMessage] = useState('')
  const [deleting, setDeleting] = useState(false)

  async function removeAdvert() {
    if (!window.confirm('Delete this advert permanently?')) return
    setDeleting(true)
    setMessage('')
    const response = await fetch(`/api/adverts/${advertId}`, { method: 'DELETE' })
    const result = await response.json()
    if (!response.ok) setMessage(result.error || 'The advert could not be deleted.')
    else router.push('/advertiser')
    setDeleting(false)
  }

  return (
    <div className="mt-6 flex flex-wrap gap-3">
      <button type="button" onClick={() => router.push(`/advertiser/adverts/${advertId}/edit`)} className="h-11 rounded-md bg-emerald-700 px-4 font-bold text-white">Edit advert</button>
      <button type="button" onClick={removeAdvert} disabled={deleting} className="h-11 rounded-md border border-red-300 px-4 font-bold text-red-800 disabled:opacity-60">{deleting ? 'Deleting...' : 'Delete advert'}</button>
      {message && <p className="basis-full font-bold text-red-800" role="alert">{message}</p>}
    </div>
  )
}
