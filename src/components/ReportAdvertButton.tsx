'use client'

import { useState } from 'react'

export default function ReportAdvertButton({ advertId }: { advertId: string }) {
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState('Inaccurate or misleading')
  const [details, setDetails] = useState('')
  const [message, setMessage] = useState('')

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const response = await fetch(`/api/adverts/${advertId}/report`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason, details }),
    })
    const result = await response.json()
    setMessage(response.ok ? 'Report submitted.' : result.error || 'Report could not be submitted.')
    if (response.ok) setOpen(false)
  }

  return (
    <div>
      <button type="button" onClick={() => setOpen(true)} className="h-11 rounded-md border border-red-300 px-4 font-bold text-red-800">Report advert</button>
      {open && (
        <dialog open className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-lg rounded-lg border border-zinc-300 bg-white p-5 text-zinc-950 shadow-xl">
          <form onSubmit={submit} className="grid gap-4">
            <h2 className="text-xl font-black">Report advert</h2>
            <label className="grid gap-2 font-bold">Reason<select value={reason} onChange={(event) => setReason(event.target.value)} className="h-12 rounded-md border border-zinc-300 px-3"><option>Inaccurate or misleading</option><option>Prohibited item or service</option><option>Spam or duplicate</option><option>Fraud or scam</option><option>Other</option></select></label>
            <label className="grid gap-2 font-bold">Details<textarea value={details} onChange={(event) => setDetails(event.target.value)} maxLength={1000} rows={4} className="rounded-md border border-zinc-300 p-3" /></label>
            <div className="flex justify-end gap-3"><button type="button" onClick={() => setOpen(false)} className="h-11 px-4 font-bold">Cancel</button><button className="h-11 rounded-md bg-red-700 px-4 font-bold text-white">Submit report</button></div>
          </form>
        </dialog>
      )}
      {message && <p className="mt-3 font-bold" role="status">{message}</p>}
    </div>
  )
}
