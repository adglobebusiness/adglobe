'use client'

import { useRouter } from 'next/navigation'
import { Bookmark, BookmarkCheck } from 'lucide-react'
import { useState } from 'react'

export default function SaveAdvertButton({ advertId, initialSaved = false }: { advertId: string; initialSaved?: boolean }) {
  const router = useRouter()
  const [saved, setSaved] = useState(initialSaved)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  async function toggle() {
    setLoading(true)
    setMessage('')
    const response = await fetch(`/api/member/saved/${advertId}`, { method: saved ? 'DELETE' : 'POST' })
    const result = await response.json()
    if (response.status === 401) router.push('/sign-in')
    else if (!response.ok) setMessage(result.error || 'Saved list could not be updated.')
    else setSaved(Boolean(result.saved))
    setLoading(false)
  }

  return <div><button type="button" onClick={toggle} disabled={loading} aria-pressed={saved} className="flex min-h-11 items-center justify-center gap-2 rounded-md border border-zinc-300 px-4 font-bold disabled:opacity-60">{saved ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}{loading ? 'Saving...' : saved ? 'Saved' : 'Save advert'}</button>{message && <p className="mt-1 text-sm font-bold text-red-800" role="alert">{message}</p>}</div>
}
