'use client'

import { useMemo, useState } from 'react'
import { Search, UserRound } from 'lucide-react'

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
  const [query, setQuery] = useState('')
  const [role, setRole] = useState('all')
  const [country, setCountry] = useState('all')
  const [message, setMessage] = useState('')

  const countries = useMemo(() => Array.from(new Set(items.map((item) => item.country).filter(Boolean))).sort(), [items])
  const filtered = useMemo(() => items.filter((item) => {
    const haystack = `${item.full_name} ${item.country} ${item.city || ''}`.toLowerCase()
    return haystack.includes(query.toLowerCase()) && (role === 'all' || item.role === role) && (country === 'all' || item.country === country)
  }), [items, query, role, country])

  async function updateUser(id: string, patch: { role?: 'member' | 'advertiser' | 'admin'; suspended?: boolean; delete?: boolean }) {
    setMessage('')
    if (patch.suspended && !window.confirm('Suspend this user account?')) return
    if (patch.suspended === false && !window.confirm('Reactivate this user account?')) return
    if (patch.delete && !window.confirm('Delete this user permanently?')) return

    const response = await fetch(`/api/admin/users/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(patch) })
    const result = await response.json()
    if (!response.ok) setMessage(result.error || 'User action failed.')
    else if (patch.delete) setItems((current) => current.filter((item) => item.id !== id))
    else {
      setItems((current) => current.map((item) => item.id === id ? { ...item, ...patch } : item))
      setMessage(patch.suspended ? 'User suspended.' : patch.suspended === false ? 'User reactivated.' : 'User role updated.')
    }
  }

  return (
    <>
      {message && <p className="mb-4 rounded-md border border-zinc-300 bg-white p-3 font-bold" role="status">{message}</p>}
      <div className="grid gap-3 rounded-lg border border-zinc-200 bg-white p-4 sm:grid-cols-[minmax(0,1fr)_160px_180px]">
        <label className="relative"><span className="sr-only">Search users</span><Search size={18} className="absolute left-3 top-3.5 text-zinc-500" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name or country" className="h-12 w-full rounded-md border border-zinc-300 pl-10 pr-4 text-base" /></label>
        <label><span className="sr-only">Filter role</span><select value={role} onChange={(event) => setRole(event.target.value)} className="h-12 w-full rounded-md border border-zinc-300 px-3"><option value="all">All roles</option><option value="member">Members</option><option value="advertiser">Advertisers</option><option value="admin">Admins</option></select></label>
        <label><span className="sr-only">Filter country</span><select value={country} onChange={(event) => setCountry(event.target.value)} className="h-12 w-full rounded-md border border-zinc-300 px-3"><option value="all">All countries</option>{countries.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
      </div>

      {filtered.length ? <div className="mt-5 grid gap-3">{filtered.map((profile) => <article key={profile.id} className="rounded-lg border border-zinc-200 bg-white p-4 shadow-sm"><div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"><div className="flex min-w-0 items-center gap-3"><span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-800"><UserRound size={22} /></span><div className="min-w-0"><p className="truncate font-black">{profile.full_name || 'Unnamed user'}</p><p className="mt-1 text-sm text-zinc-600">{profile.country}{profile.city ? ` · ${profile.city}` : ''}</p><p className="mt-1 text-xs font-bold uppercase text-zinc-500">{profile.suspended ? 'Suspended' : 'Active'} · {profile.role}</p></div></div><div className="flex flex-wrap gap-2"><label><span className="sr-only">Role</span><select aria-label={`Role for ${profile.full_name}`} value={profile.role} onChange={(event) => updateUser(profile.id, { role: event.target.value as 'member' | 'advertiser' | 'admin' })} className="h-11 rounded-md border border-zinc-300 px-3"><option value="member">Member</option><option value="advertiser">Advertiser</option><option value="admin">Admin</option></select></label><button type="button" onClick={() => updateUser(profile.id, { suspended: !profile.suspended })} className="min-h-11 rounded-md border border-zinc-300 px-4 font-bold">{profile.suspended ? 'Reactivate' : 'Suspend'}</button><button type="button" onClick={() => updateUser(profile.id, { delete: true })} className="min-h-11 rounded-md border border-red-300 px-4 font-bold text-red-800">Delete</button></div></div></article>)}</div> : <div className="mt-5 rounded-lg border border-dashed border-zinc-300 bg-white px-5 py-12 text-center"><UserRound size={32} className="mx-auto text-emerald-700" /><h2 className="mt-3 text-xl font-black">No users found</h2><p className="mt-2 text-zinc-600">Change the search or filters.</p></div>}
    </>
  )
}
