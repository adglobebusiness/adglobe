'use client'

import { useState } from 'react'

export default function ReportPaymentButton({ advertId, paymentNumber }: { advertId: string; paymentNumber: string }) {
  const [open, setOpen] = useState(false)
  const [amount, setAmount] = useState('')
  const [reference, setReference] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setMessage('')
    const response = await fetch('/api/payments/report', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ advertId, amount: Number(amount), paymentNumber, reference }),
    })
    const result = await response.json()
    if (response.ok) {
      setOpen(false)
      setMessage('Payment reported. The seller must confirm receipt.')
    } else if (response.status === 401) window.location.href = '/sign-in'
    else setMessage(result.error || 'Payment could not be reported.')
    setLoading(false)
  }

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="flex h-12 w-full items-center justify-center rounded-md border border-zinc-300 font-bold">Report payment</button>
      {open && <dialog open className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-md rounded-lg border border-zinc-300 bg-white p-5 shadow-xl"><form onSubmit={submit} className="grid gap-4"><h2 className="text-xl font-black">Report payment</h2><p className="text-sm text-zinc-600">Send payment to: <strong>{paymentNumber}</strong></p><label className="grid gap-2 font-bold">Amount (RWF)<input value={amount} onChange={(event) => setAmount(event.target.value)} inputMode="decimal" required className="h-12 rounded-md border border-zinc-300 px-4" /></label><label className="grid gap-2 font-bold">Payment reference (optional)<input value={reference} onChange={(event) => setReference(event.target.value)} maxLength={120} className="h-12 rounded-md border border-zinc-300 px-4" /></label><div className="flex justify-end gap-3"><button type="button" onClick={() => setOpen(false)} className="min-h-11 px-4 font-bold">Cancel</button><button disabled={loading} className="min-h-11 rounded-md bg-emerald-700 px-4 font-bold text-white">{loading ? 'Reporting...' : 'Report payment'}</button></div></form></dialog>}
      {message && <p className="font-bold" role="status">{message}</p>}
    </>
  )
}
