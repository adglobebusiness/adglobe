'use client'

import { useState } from 'react'

type Ticket = { id: string; subject: string; body: string; status: string; admin_reply: string | null; created_at: string }

export default function SupportRequestForm({ tickets }: { tickets: Ticket[] }) {
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setMessage('')
    const response = await fetch('/api/support', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ subject, body }) })
    const result = await response.json()
    if (response.ok) {
      setMessage('Support request sent.')
      setSubject('')
      setBody('')
      window.location.reload()
    } else setMessage(result.error || 'Request could not be sent.')
    setLoading(false)
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <form onSubmit={submit} className="grid content-start gap-4 rounded-lg border border-zinc-200 bg-white p-5 shadow-sm"><h2 className="text-xl font-black">Contact Amamaza support</h2><label className="grid gap-2 font-bold">Subject<input value={subject} onChange={(event) => setSubject(event.target.value)} minLength={3} maxLength={160} required className="h-12 rounded-md border border-zinc-300 px-4" /></label><label className="grid gap-2 font-bold">How can we help?<textarea value={body} onChange={(event) => setBody(event.target.value)} minLength={10} maxLength={5000} required rows={6} className="rounded-md border border-zinc-300 p-4" /></label>{message && <p className="font-bold" role="status">{message}</p>}<button disabled={loading} className="min-h-12 rounded-md bg-emerald-700 px-5 font-bold text-white disabled:opacity-60">{loading ? 'Sending...' : 'Send to support'}</button></form>
      <section className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm"><h2 className="text-xl font-black">Your support requests</h2>{tickets.length ? <div className="mt-4 grid gap-3">{tickets.map((ticket) => <article key={ticket.id} className="rounded-md border border-zinc-200 p-4"><div className="flex flex-wrap justify-between gap-2"><h3 className="font-bold">{ticket.subject}</h3><span className="text-sm font-bold capitalize text-zinc-600">{ticket.status}</span></div><p className="mt-2 whitespace-pre-wrap text-zinc-700">{ticket.body}</p>{ticket.admin_reply && <div className="mt-4 rounded-md bg-emerald-50 p-3"><p className="text-sm font-bold text-emerald-900">Amamaza support</p><p className="mt-1 whitespace-pre-wrap">{ticket.admin_reply}</p></div>}</article>)}</div> : <p className="mt-4 rounded-md border border-dashed border-zinc-300 py-8 text-center text-zinc-600">No support requests yet.</p>}</section>
    </div>
  )
}
