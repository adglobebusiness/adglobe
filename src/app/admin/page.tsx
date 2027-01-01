import Link from 'next/link'
import { connection } from 'next/server'
import { Users, Megaphone, WalletCards, Flag } from 'lucide-react'
import AdminShell from '@/components/admin/AdminShell'
import { requireAdminPage } from '@/lib/admin/requireAdmin'

export const instant = false

export default async function AdminDashboard() {
  await connection()
  const { supabase, profile } = await requireAdminPage()

  const [usersResult, advertsResult, subscriptionsResult, reportsResult] = await Promise.all([
    supabase.from('profiles').select('id,role,suspended'),
    supabase.from('adverts').select('id,status,is_sold'),
    supabase.from('advertiser_subscriptions').select('id,status,amount,currency,expires_at'),
    supabase.from('advert_reports').select('id,resolved'),
  ])

  const users = usersResult.data || []
  const adverts = advertsResult.data || []
  const subscriptions = subscriptionsResult.data || []
  const reports = reportsResult.data || []

  const members = users.filter((item) => item.role === 'member').length
  const sellers = users.filter((item) => item.role === 'advertiser').length
  const activeAdverts = adverts.filter((item) => item.status === 'approved' && !item.is_sold).length
  const pendingAdverts = adverts.filter((item) => item.status === 'pending').length
  const activeSubscriptions = subscriptions.filter((item) => item.status === 'active' && item.expires_at && new Date(item.expires_at) > new Date()).length
  const monthlyIncome = subscriptions.filter((item) => item.status === 'active' && item.expires_at && new Date(item.expires_at) > new Date()).reduce((total, item) => total + Number(item.amount || 0), 0)
  const openReports = reports.filter((item) => !item.resolved).length

  const stats = [
    { label: 'Members', value: members, icon: Users, detail: 'Registered buyers' },
    { label: 'Sellers', value: sellers, icon: Users, detail: 'Advertising accounts' },
    { label: 'Active adverts', value: activeAdverts, icon: Megaphone, detail: `${pendingAdverts} pending` },
    { label: 'Active subscriptions', value: activeSubscriptions, icon: WalletCards, detail: `${monthlyIncome.toLocaleString()} RWF` },
  ]

  return (
    <AdminShell profileName={profile.full_name || 'Administrator'}>
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-7 sm:py-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-sm font-bold text-emerald-700">Administration overview</p><h1 className="mt-1 text-3xl font-black">Platform summary</h1></div><Link href="/admin/users" className="flex min-h-12 items-center justify-center rounded-md border border-emerald-700 px-5 font-bold text-emerald-800">Manage users</Link></div>
        <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{stats.map((stat) => <article key={stat.label} className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><stat.icon size={22} className="text-emerald-700" /><span className="rounded-full bg-emerald-50 px-2 py-1 text-xs font-bold text-emerald-800">Live</span></div><p className="mt-5 text-sm font-bold text-zinc-600">{stat.label}</p><p className="mt-1 text-3xl font-black">{stat.value}</p><p className="mt-2 text-sm text-zinc-600">{stat.detail}</p></article>)}</div>
        <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]"><section className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm"><h2 className="text-xl font-black">Account distribution</h2><div className="mt-5 grid gap-4">{[{label:'Members',value:members,color:'bg-sky-600'},{label:'Sellers',value:sellers,color:'bg-emerald-700'}].map((item) => { const maximum = Math.max(members + sellers, 1); return <div key={item.label}><div className="mb-2 flex justify-between text-sm font-bold"><span>{item.label}</span><span>{item.value}</span></div><div className="h-3 overflow-hidden rounded-full bg-zinc-100"><div className={`h-full ${item.color}`} style={{ width: `${Math.max((item.value / maximum) * 100, item.value ? 4 : 0)}%` }} /></div></div>})}</div></section><aside className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><h2 className="text-lg font-black">Open reports</h2><Flag size={20} className="text-amber-700" /></div><p className="mt-5 text-4xl font-black">{openReports}</p><Link href="/admin/reports" className="mt-5 flex min-h-12 items-center justify-center rounded-md border border-emerald-700 font-bold text-emerald-800">Review reports</Link></aside></div>
      </div>
    </AdminShell>
  )
}
