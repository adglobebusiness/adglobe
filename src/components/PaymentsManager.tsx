'use client'

import { useState } from 'react'

type Payment = {
  id: string
  amount: number
  currency: string
  status: 'pending' | 'confirmed' | 'rejected'
  payment_number: string | null
  reference: string | null
  created_at: string
  adverts: { title: string } | null
}

export default function PaymentsManager({ payments }: { payments: Payment[] }) {
  const [items, setItems] = useState(payments)
  const [message, setMessage] = useState('')
  const [loadingId, setLoadingId] = useState('')

  async function review(id: string, status: 'confirmed' | 'rejected') {
    setLoadingId(id)
    setMessage('')
    const response = await fetch(`/api/payments/${id}/confirm`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    })
    const result = await response.json()
    if (!response.ok) setMessage(result.error || 'Payment could not be reviewed.')
    else setItems((current) => current.map((payment) => payment.id === id ? { ...payment, status } : payment))
    setLoadingId('')
  }

  return (
    <>
      {message && <p className="mb-4 rounded-md border border-red-300 bg-red-50 p-3 font-bold text-red-800" role="alert">{message}</p>}
      {items.length ? <div className="mt-5 grid gap-4">{items.map((payment) => <article key={payment.id} className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm"><div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"><div><p className="text-sm font-bold text-zinc-600">{payment.adverts?.title || 'Advert payment'}</p><p className="mt-2 text-2xl font-black">{payment.amount.toLocaleString()} {payment.currency}</p><p className="mt-2 text-sm text-zinc-600">Reference: {payment.reference || 'Not provided'} · {new Date(payment.created_at).toLocaleDateString()}</p>{payment.payment_number && <p className="mt-1 text-sm text-zinc-600">Payment number: {payment.payment_number}</p>}</div><span className="w-fit rounded-full border border-zinc-300 bg-zinc-50 px-3 py-1 text-sm font-bold capitalize">{payment.status}</span></div>{payment.status === 'pending' && <div className="mt-5 flex flex-wrap gap-3"><button type="button" disabled={loadingId === payment.id} onClick={() => review(payment.id, 'confirmed')} className="min-h-11 rounded-md bg-emerald-700 px-4 font-bold text-white disabled:opacity-60">Confirm receipt</button><button type="button" disabled={loadingId === payment.id} onClick={() => review(payment.id, 'rejected')} className="min-h-11 rounded-md border border-red-300 px-4 font-bold text-red-800 disabled:opacity-60">Reject</button></div>}</article>)}</div> : <div className="mt-5 rounded-lg border border-dashed border-zinc-300 bg-white px-5 py-12 text-center"><p className="text-xl font-black">No payments received</p><p className="mt-2 text-zinc-600">Reported mobile-money payments will appear here.</p></div>}
    </>
  )
}
