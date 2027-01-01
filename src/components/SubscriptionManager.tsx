'use client'

import { useState } from 'react'

type Subscription = {
  id: string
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

export default function SubscriptionManager({ subscriptions, monthlyPrice = 1000, currency = 'RWF' }: { subscriptions: Subscription[]; monthlyPrice?: number; currency?: string }) {
  const now = new Date()
  const active = subscriptions.find((item) => item.status === 'active' && item.expires_at && new Date(item.expires_at) > now)
  const expired = subscriptions.find((item) => item.status === 'expired' || (item.status === 'active' && item.expires_at && new Date(item.expires_at) <= now))
  const pending = subscriptions.find((item) => item.status === 'pending')
  const daysRemaining = active?.expires_at ? Math.ceil((new Date(active.expires_at).getTime() - now.getTime()) / 86400000) : null
  const renewalDue = Boolean(active && daysRemaining !== null && daysRemaining <= 7)

  function displayStatus(item: Subscription) {
    if (item.status === 'active' && item.expires_at && new Date(item.expires_at) <= now) return 'expired'
    return item.status
  }
  const [paymentNumber, setPaymentNumber] = useState('')
  const [reference, setReference] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setMessage('')
    const response = await fetch('/api/subscriptions/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ paymentNumber, reference }),
    })
    const result = await response.json()
    if (response.ok) window.location.reload()
    else setMessage(result.error || 'Subscription payment could not be submitted.')
    setLoading(false)
  }

  const status = active ? 'Active' : pending ? 'Pending confirmation' : expired ? 'Expired' : 'Inactive'
  const statusStyle = active ? 'border-emerald-200 bg-emerald-50 text-emerald-900' : pending ? 'border-amber-200 bg-amber-50 text-amber-900' : 'border-zinc-300 bg-zinc-100 text-zinc-800'

  return (
    <>
      <section className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-sm font-bold text-zinc-600">Monthly advertising subscription</p><p className="mt-2 text-3xl font-black">{monthlyPrice.toLocaleString()} {currency}</p></div><span className={`rounded-full border px-3 py-1 text-sm font-bold ${statusStyle}`}>{status}</span></div>
          {active?.expires_at ? <p className="mt-5 font-bold">Renewal date: {new Date(active.expires_at).toLocaleDateString()}</p> : pending ? <p className="mt-5 text-amber-900">Payment submitted. Waiting for confirmation.</p> : <p className="mt-5 text-zinc-600">Submit mobile-money payment to activate monthly advertising.</p>}
          {active && pending && <p className="mt-4 rounded-md border border-amber-300 bg-amber-50 p-3 font-bold text-amber-950" role="status">Your renewal payment was submitted and is awaiting manual verification.</p>}
          {renewalDue && <p className="mt-4 rounded-md border border-amber-300 bg-amber-50 p-3 font-bold text-amber-950" role="status">Your subscription expires in {daysRemaining} {daysRemaining === 1 ? 'day' : 'days'}. Submit renewal payment now to avoid adverts being hidden.</p>}
          {!active && expired && !pending && <p className="mt-4 rounded-md border border-red-300 bg-red-50 p-3 font-bold text-red-900" role="status">Your previous subscription expired. Renew to show your adverts publicly again.</p>}
        </div>

        {(!active || renewalDue) && !pending && <form onSubmit={submit} className="grid gap-4 rounded-lg border border-zinc-200 bg-white p-5 shadow-sm"><h2 className="text-lg font-black">{active ? 'Renew subscription' : 'Submit payment'}</h2><label className="grid gap-2 font-bold">Payment number<input value={paymentNumber} onChange={(event) => setPaymentNumber(event.target.value)} required className="h-12 rounded-md border border-zinc-300 px-4" /></label><label className="grid gap-2 font-bold">Payment reference<input value={reference} onChange={(event) => setReference(event.target.value)} maxLength={120} className="h-12 rounded-md border border-zinc-300 px-4" /></label>{message && <p className="text-sm font-bold" role="status">{message}</p>}<button disabled={loading} className="min-h-12 rounded-md bg-emerald-700 px-5 font-bold text-white disabled:opacity-60">{loading ? 'Submitting...' : `Submit ${monthlyPrice.toLocaleString()} ${currency}`}</button></form>}
      </section>

      <section className="mt-6 rounded-lg border border-zinc-200 bg-white p-5 shadow-sm"><h2 className="text-xl font-black">Payment history</h2>{subscriptions.length ? <div className="mt-4 grid gap-3">{subscriptions.map((item) => <article key={item.id} className="flex flex-col gap-2 rounded-md border border-zinc-200 p-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="font-bold">{item.amount.toLocaleString()} {item.currency}</p><p className="mt-1 text-sm text-zinc-600">Submitted {item.submitted_at ? new Date(item.submitted_at).toLocaleDateString() : new Date(item.created_at).toLocaleDateString()}{item.expires_at ? ` · Expires ${new Date(item.expires_at).toLocaleDateString()}` : ''}</p></div><span className="w-fit rounded-full border border-zinc-300 px-3 py-1 text-sm font-bold capitalize">{displayStatus(item)}</span></article>)}</div> : <div className="mt-4 rounded-md border border-dashed border-zinc-300 py-10 text-center text-zinc-600">No subscription payments yet.</div>}</section>
    </>
  )
}
