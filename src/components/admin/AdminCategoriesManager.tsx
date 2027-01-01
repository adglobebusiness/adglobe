'use client'

import { useMemo, useState } from 'react'
import { Check, Eye, EyeOff, FolderTree, Plus, Save, Search, X } from 'lucide-react'

type Category = { id: number; name: string; name_rw: string | null; name_fr: string | null; approved: boolean }
type CategoryRequest = { id: string; name: string; country: string | null; status: string; created_at: string }

export default function AdminCategoriesManager({ categories, requests }: { categories: Category[]; requests: CategoryRequest[] }) {
  const [items, setItems] = useState(categories)
  const [pendingRequests, setPendingRequests] = useState(requests)
  const [search, setSearch] = useState('')
  const [newName, setNewName] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [busyId, setBusyId] = useState('')
  const [mergeTargets, setMergeTargets] = useState<Record<string, string>>({})

  const filtered = useMemo(() => items.filter((category) => category.name.toLowerCase().includes(search.toLowerCase())), [items, search])

  async function createCategory(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setMessage('')
    const response = await fetch('/api/admin/categories', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: newName }) })
    const result = await response.json()
    if (!response.ok) setMessage(result.error || 'Category could not be added.')
    else {
      setItems((current) => [...current, result.category].sort((a, b) => a.name.localeCompare(b.name)))
      setNewName('')
      setMessage('Category added.')
    }
    setLoading(false)
  }

  async function editCategory(category: Category) {
    const name = window.prompt('Edit category name', category.name)
    if (!name || name.trim() === category.name) return
    const response = await fetch(`/api/admin/categories/${category.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: name.trim() }) })
    const result = await response.json()
    if (!response.ok) setMessage(result.error || 'Category could not be renamed.')
    else setItems((current) => current.map((item) => item.id === category.id ? { ...item, name: name.trim() } : item))
  }

  async function toggleVisibility(category: Category) {
    const approved = !category.approved
    if (!approved && !window.confirm(`Hide “${category.name}” from advert forms?`)) return
    const response = await fetch(`/api/admin/categories/${category.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ approved }) })
    const result = await response.json()
    if (!response.ok) setMessage(result.error || 'Category visibility could not be changed.')
    else setItems((current) => current.map((item) => item.id === category.id ? { ...item, approved } : item))
  }

  async function resolveRequest(request: CategoryRequest, action: 'approve' | 'merge' | 'reject') {
    if (action === 'reject' && !window.confirm(`Reject the suggestion “${request.name}”?`)) return
    setBusyId(request.id)
    setMessage('')
    const categoryId = action === 'merge' ? Number(mergeTargets[request.id]) : undefined
    const response = await fetch(`/api/admin/categories/requests/${request.id}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action, categoryId }) })
    const result = await response.json()
    if (!response.ok) setMessage(result.error || 'Request could not be resolved.')
    else {
      setPendingRequests((current) => current.filter((item) => item.id !== request.id))
      setMessage(action === 'reject' ? 'Suggestion rejected.' : action === 'merge' ? 'Suggestion merged.' : 'Category approved and added.')
    }
    setBusyId('')
  }

  return (
    <div className="grid gap-7">
      {message && <p className="rounded-md border border-zinc-300 bg-white p-3 font-bold" role="status">{message}</p>}

      <section className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm">
        <div className="flex items-start gap-3"><FolderTree className="mt-1 text-emerald-700" size={22} /><div><h2 className="text-xl font-black">Categories</h2><p className="mt-1 text-base text-zinc-600">Add, rename or hide categories available to advertisers.</p></div></div>
        <form onSubmit={createCategory} className="mt-5 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]"><label className="sr-only" htmlFor="new-category">New category name</label><input id="new-category" value={newName} onChange={(event) => setNewName(event.target.value)} minLength={2} maxLength={80} required placeholder="Add a category" className="h-12 rounded-md border border-zinc-300 px-4" /><button disabled={loading} className="flex min-h-12 items-center justify-center gap-2 rounded-md bg-emerald-700 px-5 font-bold text-white"><Plus size={19} />Add category</button></form>
        <label className="relative mt-4 block"><span className="sr-only">Search categories</span><Search size={18} className="absolute left-3 top-3.5 text-zinc-500" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search categories" className="h-12 w-full rounded-md border border-zinc-300 pl-10 pr-4" /></label>
        <div className="mt-4 grid gap-2">{filtered.map((category) => <article key={category.id} className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-zinc-200 p-3"><div><p className="font-bold">{category.name}</p><p className="mt-1 text-sm text-zinc-600">{category.approved ? 'Visible to advertisers' : 'Hidden'}</p></div><div className="flex flex-wrap gap-2"><button type="button" onClick={() => editCategory(category)} className="min-h-11 rounded-md border border-zinc-300 px-4 font-bold">Rename</button><button type="button" onClick={() => toggleVisibility(category)} className="flex min-h-11 items-center gap-2 rounded-md border border-zinc-300 px-4 font-bold">{category.approved ? <><EyeOff size={17} />Hide</> : <><Eye size={17} />Show</>}</button></div></article>)}</div>
        {!filtered.length && <p className="py-6 text-center text-zinc-600">No categories match this search.</p>}
      </section>

      <section className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm">
        <div className="flex items-start gap-3"><Check className="mt-1 text-emerald-700" size={22} /><div><h2 className="text-xl font-black">Suggested categories</h2><p className="mt-1 text-base text-zinc-600">Review names entered by advertisers and approve or merge duplicates.</p></div></div>
        {pendingRequests.length ? <div className="mt-5 grid gap-3">{pendingRequests.map((request) => <article key={request.id} className="rounded-md border border-zinc-200 p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="font-black">{request.name}</p><p className="mt-1 text-sm text-zinc-600">{request.country || 'Country not provided'} · {new Date(request.created_at).toLocaleDateString()}</p></div><span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-sm font-bold text-amber-900">Pending</span></div><div className="mt-4 flex flex-wrap gap-2"><button type="button" disabled={busyId === request.id} onClick={() => resolveRequest(request, 'approve')} className="flex min-h-11 items-center gap-2 rounded-md bg-emerald-700 px-4 font-bold text-white"><Check size={17} />Approve</button><label className="sr-only" htmlFor={`merge-${request.id}`}>Merge suggestion into category</label><select id={`merge-${request.id}`} value={mergeTargets[request.id] || ''} onChange={(event) => setMergeTargets((current) => ({ ...current, [request.id]: event.target.value }))} className="min-h-11 rounded-md border border-zinc-300 px-3"><option value="">Choose merge target</option>{items.filter((category) => category.approved).map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select><button type="button" disabled={busyId === request.id || !mergeTargets[request.id]} onClick={() => resolveRequest(request, 'merge')} className="min-h-11 rounded-md border border-zinc-300 px-4 font-bold disabled:opacity-50">Merge</button><button type="button" disabled={busyId === request.id} onClick={() => resolveRequest(request, 'reject')} className="flex min-h-11 items-center gap-2 rounded-md border border-red-300 px-4 font-bold text-red-800"><X size={17} />Reject</button></div></article>)}</div> : <div className="mt-5 rounded-md border border-dashed border-zinc-300 px-5 py-8 text-center text-zinc-600">No pending category suggestions.</div>}
      </section>
    </div>
  )
}
