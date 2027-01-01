import { connection } from 'next/server'
import { Activity } from 'lucide-react'
import AdminShell from '@/components/admin/AdminShell'
import { requireAdminPage } from '@/lib/admin/requireAdmin'

export const instant = false

type SearchParams = { entity?: string; action?: string }

export default async function AdminActivityPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await connection()
  const params = await searchParams
  const { supabase, profile } = await requireAdminPage()

  let query = supabase
    .from('admin_activity_log')
    .select('id,actor_id,action,entity,entity_id,created_at')
    .order('created_at', { ascending: false })
    .limit(200)
  if (params.entity && params.entity !== 'all') query = query.eq('entity', params.entity)
  if (params.action && params.action !== 'all') query = query.eq('action', params.action)

  const { data: rows, error } = await query
  const actorIds = Array.from(new Set((rows || []).map((row) => row.actor_id).filter((id): id is string => Boolean(id))))
  const { data: actors } = actorIds.length ? await supabase.from('profiles').select('id,full_name').in('id', actorIds) : { data: [] }
  const actorNames = new Map((actors || []).map((actor) => [actor.id, actor.full_name || 'User']))

  return (
    <AdminShell profileName={profile.full_name || 'Administrator'}>
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-7 sm:py-8">
        <div><p className="text-sm font-bold text-emerald-700">Accountability</p><h1 className="mt-1 text-3xl font-black">Activity Log</h1><p className="mt-2 text-base text-zinc-600">Audit trail of account, advert, category and support changes. Private message content is not recorded.</p></div>
        <form action="/admin/activity" method="get" className="mt-6 grid gap-3 rounded-lg border border-zinc-200 bg-white p-4 sm:grid-cols-[1fr_1fr_auto]"><label><span className="sr-only">Filter entity</span><select name="entity" defaultValue={params.entity || 'all'} className="h-12 w-full rounded-md border border-zinc-300 px-3"><option value="all">All entities</option><option value="profiles">Users</option><option value="adverts">Adverts</option><option value="categories">Categories</option><option value="category_requests">Category requests</option><option value="advertiser_subscriptions">Subscriptions</option><option value="advert_reports">Reports</option><option value="support_messages">Support</option></select></label><label><span className="sr-only">Filter action</span><select name="action" defaultValue={params.action || 'all'} className="h-12 w-full rounded-md border border-zinc-300 px-3"><option value="all">All actions</option><option value="create">Created</option><option value="update">Updated</option><option value="delete">Deleted</option></select></label><button className="min-h-12 rounded-md bg-emerald-700 px-5 font-bold text-white">Filter</button></form>
        {error ? <p className="mt-5 rounded-md border border-red-300 bg-red-50 p-4 font-bold text-red-800" role="alert">Activity log could not be loaded. Apply the activity log migration.</p> : rows?.length ? <div className="mt-5 overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-sm"><div className="grid grid-cols-[1fr_1fr_1fr] gap-3 border-b border-zinc-200 bg-zinc-50 px-4 py-3 text-sm font-bold text-zinc-600"><span>Action</span><span>Record</span><span>When</span></div>{rows.map((row) => <article key={row.id} className="grid grid-cols-[1fr_1fr_1fr] items-center gap-3 border-b border-zinc-100 px-4 py-4 last:border-0"><div className="flex items-center gap-3"><Activity size={18} className="shrink-0 text-emerald-700" /><div><p className="font-bold capitalize">{row.action} {row.entity.replaceAll('_', ' ')}</p><p className="mt-1 text-sm text-zinc-600">{row.actor_id ? actorNames.get(row.actor_id) || 'User' : 'System'}</p></div></div><span className="truncate font-mono text-sm text-zinc-700">{row.entity_id || '—'}</span><time className="text-sm text-zinc-600" dateTime={row.created_at}>{new Date(row.created_at).toLocaleString()}</time></article>)}</div> : <div className="mt-5 rounded-lg border border-dashed border-zinc-300 bg-white px-5 py-12 text-center"><Activity size={30} className="mx-auto text-emerald-700" /><h2 className="mt-3 text-xl font-black">No activity recorded</h2><p className="mt-2 text-zinc-600">Changes made after the audit migration will appear here.</p></div>}
      </div>
    </AdminShell>
  )
}
