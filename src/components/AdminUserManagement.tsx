'use client'

import { useState } from 'react'

type UserProfile = {
  id: string
  full_name: string
  country: string
  city: string | null
  role: 'member' | 'advertiser' | 'admin'
  suspended: boolean
}

export default function AdminUserManagement({ users }: { users: UserProfile[] }) {
  const [items, setItems] = useState(users)
  const [message, setMessage] = useState('')

  async function updateUser(id: string, patch: { role?: 'member' | 'advertiser' | 'admin'; suspended?: boolean; delete?: boolean }) {
    setMessage('')
    if (patch.delete && !window.confirm('Delete this user permanently?')) return
    const response = await fetch(`/api/admin/users/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    })
    const result = await response.json()
    if (!response.ok) setMessage(result.error || 'User action failed.')
    else if (patch.delete) setItems((current) => current.filter((item) => item.id !== id))
    else setItems((current) => current.map((item) => item.id === id ? { ...item, ...patch } : item))
  }

  return (
    <section className="mt-6">
      <h2 className="text-xl font-black">Manage users</h2>
      {message && <p className="mt-3 rounded-md border border-red-300 bg-red-50 p-3 text-red-800" role="alert">{message}</p>}
      <div className="mt-4 grid gap-3">{items.map((profile) => <article key={profile.id} className="rounded-lg border border-zinc-200 bg-white p-4"><div className="flex flex-wrap items-start justify-between gap-4"><div><p className="font-black">{profile.full_name || 'Unnamed user'}</p><p className="mt-1 text-sm text-zinc-600">{profile.country}{profile.city ? ` · ${profile.city}` : ''}</p></div><div className="flex flex-wrap gap-2"><select aria-label={`Role for ${profile.full_name}`} value={profile.role} onChange={(event) => updateUser(profile.id, { role: event.target.value as 'member' | 'advertiser' | 'admin' })} className="h-10 rounded-md border border-zinc-300 px-3"><option value="member">Member</option><option value="advertiser">Advertiser</option><option value="admin">Admin</option></select><button type="button" onClick={() => updateUser(profile.id, { suspended: !profile.suspended })} className="h-10 rounded-md border border-zinc-300 px-3 font-bold">{profile.suspended ? 'Reactivate' : 'Suspend'}</button><button type="button" onClick={() => updateUser(profile.id, { delete: true })} className="h-10 rounded-md border border-red-300 px-3 font-bold text-red-800">Delete</button></div></div></article>)}</div>
    </section>
  )
}
