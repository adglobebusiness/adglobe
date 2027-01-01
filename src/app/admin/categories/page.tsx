import { connection } from 'next/server'
import AdminShell from '@/components/admin/AdminShell'
import AdminCategoriesManager from '@/components/admin/AdminCategoriesManager'
import { requireAdminPage } from '@/lib/admin/requireAdmin'

export const instant = false

export default async function AdminCategoriesPage() {
  await connection()
  const { supabase, profile } = await requireAdminPage()
  const [categoriesResult, requestsResult] = await Promise.all([
    supabase.from('categories').select('id,name,name_rw,name_fr,approved').order('name'),
    supabase.from('category_requests').select('id,name,country,status,created_at').eq('status', 'pending').order('created_at', { ascending: false }),
  ])

  return (
    <AdminShell profileName={profile.full_name || 'Administrator'}>
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-7 sm:py-8">
        <div><p className="text-sm font-bold text-emerald-700">Classification management</p><h1 className="mt-1 text-3xl font-black">Categories</h1><p className="mt-2 text-base text-zinc-600">Manage advert categories and review advertiser suggestions.</p></div>
        {(categoriesResult.error || requestsResult.error) ? <p className="mt-6 rounded-md border border-red-300 bg-red-50 p-4 font-bold text-red-800" role="alert">Categories could not be loaded. Check that the admin category migration has been applied.</p> : <div className="mt-6"><AdminCategoriesManager categories={categoriesResult.data || []} requests={requestsResult.data || []} /></div>}
      </div>
    </AdminShell>
  )
}
