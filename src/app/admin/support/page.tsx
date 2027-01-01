import { connection } from 'next/server'
import AdminShell from '@/components/admin/AdminShell'
import AdminSupportManager from '@/components/admin/AdminSupportManager'
import { requireAdminPage } from '@/lib/admin/requireAdmin'

export const instant = false

export default async function AdminSupportPage() {
  await connection()
  const { supabase, profile } = await requireAdminPage()
  const { data: tickets, error } = await supabase
    .from('support_messages')
    .select('id,user_id,subject,body,status,admin_reply,created_at')
    .order('created_at', { ascending: false })

  const ids = Array.from(new Set((tickets || []).map((ticket) => ticket.user_id)))
  const { data: profiles } = ids.length ? await supabase.from('profiles').select('id,full_name').in('id', ids) : { data: [] }
  const names = new Map((profiles || []).map((item) => [item.id, item.full_name || 'User']))
  const normalized = (tickets || []).map((ticket) => ({ ...ticket, user_name: names.get(ticket.user_id) || 'User', user_email: 'Account contact' }))

  return (
    <AdminShell profileName={profile.full_name || 'Administrator'}>
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-7 sm:py-8"><div><p className="text-sm font-bold text-emerald-700">User assistance</p><h1 className="mt-1 text-3xl font-black">Messages & Support</h1><p className="mt-2 text-base text-zinc-600">Reply to support requests only. Private buyer-seller conversations are not accessible here.</p></div>{error ? <p className="mt-6 rounded-md border border-red-300 bg-red-50 p-4 font-bold text-red-800" role="alert">Support messages could not be loaded. Apply the support migration.</p> : <div className="mt-6"><AdminSupportManager tickets={normalized} /></div>}</div>
    </AdminShell>
  )
}
