'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

export default function StartChatButton({ advertId }: { advertId: string }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  async function startChat() {
    setLoading(true)
    setMessage('')
    const response = await fetch('/api/conversations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ advertId }),
    })
    const result = await response.json()
    if (response.ok) router.push(`/advertiser/messages/${result.conversationId}`)
    else if (response.status === 401) router.push('/sign-in')
    else setMessage(result.error || 'The conversation could not be started.')
    setLoading(false)
  }

  return (
    <div>
      <button type="button" onClick={startChat} disabled={loading} className="flex h-12 w-full items-center justify-center rounded-md border border-emerald-700 font-bold text-emerald-800 disabled:opacity-60">{loading ? 'Opening chat...' : 'Start chat'}</button>
      {message && <p className="mt-2 text-sm font-bold text-red-800" role="alert">{message}</p>}
    </div>
  )
}
