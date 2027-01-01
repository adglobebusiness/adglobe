'use client'

import { useMemo, useState } from 'react'
import { Check, Clock3, WalletCards, X } from 'lucide-react'

type Subscription = {
  id: string
  advertiser_id: string
  advertiser_name: string
  status: 'inactive' | 'pending' | 'active' | 'expired' | 'rejected'
  amount: number
  currency: string
  payment_number: string | null
  reference: string | null
  submitted_at: string | null
  starts_at: string | null
  expires_at: string | null
  created_at: string
}

export default function AdminSubscriptionsManager({ subscriptions, monthlyPrice = 1000, currency = 'RWF' }: { subscriptions: Subscription[]; monthlyPrice?: number; currency?: string }) {
  const [items, setItems] = useState(subscriptions)
  const [filter, setFilter] = useState('pending')
  const [message, setMessage] = useState('')
  const [loadingId, setLoadingId] = useState('')

  const filtered = useMemo(() => items.filter((item) => filter === 'all' || item.status === filter), [items, filter])

  async function review(id: string, action: 'confirm' | 'reject') {
    const prompt = action === 'confirm' ? 'Confirm this mobile-money subscription payment was received?' : 'Reject this subscription payment submission?'
    if (!window.confirm(prompt)) return
    setLoadingId(id)
    setMessage('')
    const response = await fetch(`/api/admin/subscriptions/${id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action }),
    })
    const result = await response.json()
    if (!response.ok) setMessage(result.error || 'Subscription action failed.')
    else setItems((current) => current.map((item) => item.id === id ? { ...item, status: action === 'confirm' ? 'active' : 'rejected', starts_at: action === 'confirm' ? new Date().toISOString() : item.starts_at, expires_at: result.expiresAt || item.expires_at } : item))
    setLoadingId('')
  }

  return (
    <>
      {message && <p className="mb-4 rounded-md border border-red-300 bg-red-50 p-3 font-bold text-red-800" role="alert">{message}</p>}
      <div className="grid gap-3 rounded-lg border border-zinc-200 bg-white p-4 sm:grid-cols-[minmax(0,1fr)_220px]">
        <p className="flex items-center gap-2 text-base font-bold text-zinc-700"><WalletCards size={19} />Monthly plan: {monthlyPrice.toLocaleString()} {currency}</p>
        <label><span className="sr-only">Filter subscriptions</span><select value={filter} onChange={(event) => setFilter(event.target.value)} className="h-12 w-full rounded-md border border-zinc-300 px-3"><option value="pending">Pending verification</option><option value="active">Active</option><option value="expired">Expired</option><option value="rejected">Rejected</option><option value="all">All</option></select></label>
      </div>

      {filtered.length ? <div className="mt-5 grid gap-4">{filtered.map((item) => <article key={item.id} className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm"><div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"><div><p className="text-lg font-black">{item.advertiser_name || 'Advertiser'}</p><p className="mt-1 text-sm text-zinc-600">Submitted {item.submitted_at ? new Date(item.submitted_at).toLocaleString() : new Date(item.created_at).toLocaleString()}</p><p className="mt-4 text-2xl font-black">{item.amount.toLocaleString()} {item.currency}</p><p className="mt-1 text-sm text-zinc-600">Payment number: {item.payment_number || 'Not provided'} · Reference: {item.reference || 'Not provided'}</p>{item.expires_at && <p className="mt-2 text-sm font-bold">Expires {new Date(item.expires_at).toLocaleDateString()}</p>}</div><span className="flex w-fit items-center gap-2 rounded-full border border-zinc-300 px-3 py-1 text-sm font-bold capitalize"><Clock3 size={16} />{item.status}</span></div>{item.status === 'pending' && <div className="mt-5 flex flex-wrap gap-3"><button type="button" disabled={loadingId === item.id} onClick={() => review(item.id, 'confirm')} className="flex min-h-11 items-center gap-2 rounded-md bg-emerald-700 px-4 font-bold text-white disabled:opacity-60"><Check size={18} />Confirm payment</button><button type="button" disabled={loadingId === item.id} onClick={() => review(item.id, 'reject')} className="flex min-h-11 items-center gap-2 rounded-md border border-red-300 px-4 font-bold text-red-800 disabled:opacity-60"><X size={18} />Reject</button></div>}</article>)}</div> : <div className="mt-5 rounded-lg border border-dashed border-zinc-300 bg-white px-5 py-12 text-center"><WalletCards size={32} className="mx-auto text-emerald-700" /><h2 className="mt-3 text-xl font-black">No {filter === 'all' ? '' : `${filter} `}subscriptions</h2><p className="mt-2 text-zinc-600">Subscription records will appear here.</p></div>}
    </>
  )
}
