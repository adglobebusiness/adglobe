import { connection } from 'next/server'
import AdminShell from '@/components/admin/AdminShell'
import AdminUserManagement from '@/components/AdminUserManagement'
import { requireAdminPage } from '@/lib/admin/requireAdmin'

export const instant = false

export default async function AdminUsersPage() {
  await connection()
  const { supabase, profile } = await requireAdminPage()

  const { data: users, error } = await supabase
    .from('profiles')
    .select('id,full_name,country,city,role,suspended')
    .order('created_at', { ascending: false })

  const normalizedUsers = (users || []).map((item) => ({
    id: item.id,
    full_name: item.full_name || '',
    country: item.country || '',
    city: item.city,
    role: item.role as 'member' | 'advertiser' | 'admin',
    suspended: item.suspended || false,
  }))

  return (
    <AdminShell profileName={profile.full_name || 'Administrator'}>
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-7 sm:py-8">
        <div><p className="text-sm font-bold text-emerald-700">Account management</p><h1 className="mt-1 text-3xl font-black">Users</h1><p className="mt-2 text-base text-zinc-600">Search, filter and manage members and advertiser accounts.</p></div>
        {error ? <p className="mt-6 rounded-md border border-red-300 bg-red-50 p-4 font-bold text-red-800" role="alert">Users could not be loaded.</p> : <div className="mt-6"><AdminUserManagement users={normalizedUsers} /></div>}
      </div>
    </AdminShell>
  )
}
