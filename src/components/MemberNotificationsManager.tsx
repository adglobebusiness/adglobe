'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { Bell, CheckCheck, MessageCircle, Tag } from 'lucide-react'

type Notification = { id: string; kind: 'message' | 'saved_advert'; title: string; body: string; href: string; read_at: string | null; created_at: string }

export default function MemberNotificationsManager({ notifications }: { notifications: Notification[] }) {
  const [items, setItems] = useState(notifications)
  const [filter, setFilter] = useState<'all' | 'unread'>('all')
  const [message, setMessage] = useState('')
  const unreadCount = items.filter((item) => !item.read_at).length
  const visible = useMemo(() => filter === 'unread' ? items.filter((item) => !item.read_at) : items, [items, filter])

  async function markRead(id?: string) {
    setMessage('')
    const response = await fetch('/api/member/notifications', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(id ? { id } : { all: true }) })
    const result = await response.json()
    if (!response.ok) setMessage(result.error || 'Notifications could not be updated.')
    else {
      const readAt = new Date().toISOString()
      setItems((current) => current.map((item) => !id || item.id === id ? { ...item, read_at: readAt } : item))
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-zinc-200 bg-white p-4"><div className="flex items-center gap-3"><Bell className="text-emerald-700" size={22} /><p className="font-bold">{unreadCount} unread</p></div><div className="flex flex-wrap gap-2"><label><span className="sr-only">Filter notifications</span><select value={filter} onChange={(event) => setFilter(event.target.value as 'all' | 'unread')} className="h-11 rounded-md border border-zinc-300 px-3"><option value="all">All notifications</option><option value="unread">Unread only</option></select></label>{unreadCount > 0 && <button type="button" onClick={() => markRead()} className="flex min-h-11 items-center gap-2 rounded-md border border-zinc-300 px-4 font-bold"><CheckCheck size={18} />Mark all read</button>}</div></div>
      {message && <p className="mt-4 rounded-md border border-red-300 bg-red-50 p-3 font-bold text-red-800" role="alert">{message}</p>}
      {visible.length ? <div className="mt-4 grid gap-3">{visible.map((item) => <article key={item.id} className={`rounded-lg border bg-white p-4 shadow-sm ${item.read_at ? 'border-zinc-200' : 'border-emerald-300'}`}><div className="flex items-start gap-3"><span className="mt-1 text-emerald-700">{item.kind === 'message' ? <MessageCircle size={20} /> : <Tag size={20} />}</span><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-black">{item.title}</h2>{!item.read_at && <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-900">Unread</span>}</div><p className="mt-1 text-base text-zinc-700">{item.body}</p><time className="mt-2 block text-sm text-zinc-500" dateTime={item.created_at}>{new Date(item.created_at).toLocaleString()}</time><div className="mt-3 flex gap-4"><Link href={item.href} onClick={() => { if (!item.read_at) void markRead(item.id) }} className="font-bold text-emerald-800 underline underline-offset-4">Open</Link>{!item.read_at && <button type="button" onClick={() => markRead(item.id)} className="font-bold text-zinc-700 underline underline-offset-4">Mark read</button>}</div></div></div></article>)}</div> : <div className="mt-4 rounded-lg border border-dashed border-zinc-300 bg-white px-5 py-12 text-center"><Bell size={30} className="mx-auto text-emerald-700" /><h2 className="mt-3 text-xl font-black">{filter === 'unread' ? 'All caught up' : 'No notifications yet'}</h2><p className="mt-2 text-zinc-600">New seller messages and updates to saved adverts will appear here.</p></div>}
    </>
  )
}
