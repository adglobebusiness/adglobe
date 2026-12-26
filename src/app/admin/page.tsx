import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import AdminUserManagement from '@/components/AdminUserManagement'

export const instant = false

export default async function AdminDashboard() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/sign-in')
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle()
  if (profile?.role !== 'admin') redirect('/member')
  const { data: users } = await supabase
    .from('profiles').select('id,full_name,country,city,role,suspended').order('created_at', { ascending: false })

  return (
    <main className="min-h-screen bg-[#f4f6f2]">
      <header className="border-b border-zinc-200 bg-white"><div className="mx-auto flex h-20 max-w-6xl items-center justify-between px-5 sm:px-8"><Link href="/" className="text-2xl font-black text-emerald-800">Amamaza Admin</Link><Link href="/" className="font-bold underline">View site</Link></div></header>
      <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8">
        <h1 className="text-3xl font-black">Administration overview</h1>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {['Members', 'Advertisers', 'Suspended', 'Admin accounts'].map((label) => <article key={label} className="rounded-lg border border-zinc-200 bg-white p-5"><p className="text-sm font-bold text-zinc-600">{label}</p><p className="mt-3 text-3xl font-black">{users?.filter((profile) => label === 'Members' ? profile.role === 'member' : label === 'Advertisers' ? profile.role === 'advertiser' : label === 'Suspended' ? profile.suspended : profile.role === 'admin').length || 0}</p></article>)}
        </div>
        <AdminUserManagement users={(users || []).map((profile) => ({ ...profile, suspended: profile.suspended || false }))} />
      </div>
    </main>
  )
}
