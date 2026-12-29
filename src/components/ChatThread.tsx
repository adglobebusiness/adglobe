'use client'

import { useEffect, useRef, useState } from 'react'

type ChatMessage = {
  id: string
  body: string
  sender_id: string
  created_at: string
}

export default function ChatThread({ conversationId, currentUserId }: { conversationId: string; currentUserId: string }) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [body, setBody] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let cancelled = false

    async function pollMessages() {
      const response = await fetch(`/api/conversations/${conversationId}/messages`)
      const result = await response.json()
      if (cancelled) return
      if (response.ok) setMessages(result.messages || [])
      else setError(result.error || 'Messages could not be loaded.')
      setLoading(false)
    }

    pollMessages()
    const interval = window.setInterval(pollMessages, 5000)
    return () => {
      cancelled = true
      window.clearInterval(interval)
    }
  }, [conversationId])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: 'end' })
  }, [messages])

  async function sendMessage(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!body.trim()) return
    setSending(true)
    setError('')
    const response = await fetch(`/api/conversations/${conversationId}/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ body }),
    })
    const result = await response.json()
    if (!response.ok) setError(result.error || 'Message could not be sent.')
    else {
      setBody('')
      setMessages((current) => [...current, result.message])
    }
    setSending(false)
  }

  return (
    <div className="grid min-h-[520px] grid-rows-[minmax(0,1fr)_auto] rounded-lg border border-zinc-200 bg-white">
      <div className="overflow-y-auto p-4 sm:p-5" aria-live="polite">
        {loading ? <p className="text-zinc-600">Loading messages...</p> : error ? <p className="rounded-md border border-red-300 bg-red-50 p-3 font-bold text-red-800" role="alert">{error}</p> : messages.length ? messages.map((message) => {
          const own = message.sender_id === currentUserId
          return <div key={message.id} className={`mb-3 flex ${own ? 'justify-end' : 'justify-start'}`}><div className={`max-w-[82%] rounded-lg px-4 py-3 ${own ? 'bg-emerald-700 text-white' : 'border border-zinc-200 bg-zinc-50 text-zinc-950'}`}><p className="whitespace-pre-wrap break-words">{message.body}</p><time className="mt-1 block text-xs opacity-75" dateTime={message.created_at}>{new Date(message.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</time></div></div>
        }) : <div className="flex h-full items-center justify-center text-center text-zinc-600"><p>No messages yet.<br />Send the first message.</p></div>}
        <div ref={bottomRef} />
      </div>
      <form onSubmit={sendMessage} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 border-t border-zinc-200 p-3"><label className="sr-only" htmlFor="message-body">Message</label><input id="message-body" value={body} onChange={(event) => setBody(event.target.value)} maxLength={3000} placeholder="Write a message" className="h-12 rounded-md border border-zinc-300 px-4" /><button disabled={sending || !body.trim()} className="h-12 rounded-md bg-emerald-700 px-5 font-bold text-white disabled:opacity-50">{sending ? 'Sending...' : 'Send'}</button></form>
    </div>
  )
}
