'use client'

import { useState } from 'react'
import { LifeBuoy } from 'lucide-react'

type Ticket = { id: string; subject: string; body: string; status: string; admin_reply: string | null; created_at: string; user_name: string; user_email: string }

export default function AdminSupportManager({ tickets }: { tickets: Ticket[] }) {
  const [items, setItems] = useState(tickets)
  const [replyById, setReplyById] = useState<Record<string, string>>({})
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState('')

  async function act(ticket: Ticket, action: 'reply' | 'close') {
    if (action === 'reply' && !replyById[ticket.id]?.trim()) {
      setMessage('Write a reply before sending.')
      return
    }
    setBusy(ticket.id)
    setMessage('')
    const response = await fetch(`/api/admin/support/${ticket.id}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action, reply: replyById[ticket.id] }) })
    const result = await response.json()
    if (!response.ok) setMessage(result.error || 'Support action failed.')
    else setItems((current) => current.map((item) => item.id === ticket.id ? { ...item, status: action === 'close' ? 'closed' : 'replied', admin_reply: action === 'reply' ? replyById[ticket.id] : item.admin_reply } : item))
    setBusy('')
  }

  return <>
    {message && <p className="mb-4 rounded-md border border-red-300 bg-red-50 p-3 font-bold text-red-800" role="alert">{message}</p>}
    {items.length ? <div className="grid gap-4">{items.map((ticket) => <article key={ticket.id} className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm"><div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-lg font-black">{ticket.subject}</h2><p className="mt-1 text-sm text-zinc-600">{ticket.user_name} · {ticket.user_email} · {new Date(ticket.created_at).toLocaleString()}</p></div><span className="rounded-full border border-zinc-300 px-3 py-1 text-sm font-bold capitalize">{ticket.status}</span></div><p className="mt-4 whitespace-pre-wrap text-zinc-800">{ticket.body}</p>{ticket.admin_reply && <div className="mt-4 rounded-md bg-emerald-50 p-3"><p className="text-sm font-bold">Previous reply</p><p className="mt-1 whitespace-pre-wrap">{ticket.admin_reply}</p></div>}{ticket.status !== 'closed' && <div className="mt-4 grid gap-3"><label className="grid gap-2 font-bold">Reply<textarea value={replyById[ticket.id] || ''} onChange={(event) => setReplyById((current) => ({ ...current, [ticket.id]: event.target.value }))} maxLength={5000} rows={3} className="rounded-md border border-zinc-300 p-3" /></label><div className="flex flex-wrap gap-3"><button type="button" disabled={busy === ticket.id} onClick={() => act(ticket, 'reply')} className="min-h-11 rounded-md bg-emerald-700 px-4 font-bold text-white">Send reply</button><button type="button" disabled={busy === ticket.id} onClick={() => act(ticket, 'close')} className="min-h-11 rounded-md border border-zinc-300 px-4 font-bold">Close request</button></div></div>}</article>)}</div> : <div className="rounded-lg border border-dashed border-zinc-300 bg-white px-5 py-12 text-center"><LifeBuoy size={30} className="mx-auto text-emerald-700" /><h2 className="mt-3 text-xl font-black">No support messages</h2><p className="mt-2 text-zinc-600">Requests from users will appear here.</p></div>}
  </>
}
