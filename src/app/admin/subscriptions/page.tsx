import { connection } from 'next/server'
import AdminShell from '@/components/admin/AdminShell'
import AdminSubscriptionsManager from '@/components/admin/AdminSubscriptionsManager'
import { requireAdminPage } from '@/lib/admin/requireAdmin'

export const instant = false

export default async function AdminSubscriptionsPage() {
  await connection()
  const { supabase, profile } = await requireAdminPage()
  const { data: subscriptions, error } = await supabase
    .from('advertiser_subscriptions')
    .select('id,advertiser_id,status,amount,currency,payment_number,reference,submitted_at,starts_at,expires_at,created_at')
    .order('created_at', { ascending: false })
  const { data: settings } = await supabase.from('platform_settings').select('monthly_subscription_price,currency').eq('id', true).maybeSingle()

  const advertiserIds = Array.from(new Set((subscriptions || []).map((item) => item.advertiser_id)))
  const { data: profiles } = advertiserIds.length
    ? await supabase.from('profiles').select('id,full_name,business_name').in('id', advertiserIds)
    : { data: [] }

  const names = new Map((profiles || []).map((item) => [item.id, item.business_name || item.full_name || 'Advertiser']))
  const normalized = (subscriptions || []).map((item) => ({
    ...item,
    amount: Number(item.amount),
    status: (item.status === 'active' && item.expires_at && new Date(item.expires_at) <= new Date() ? 'expired' : item.status) as 'inactive' | 'pending' | 'active' | 'expired' | 'rejected',
    advertiser_name: names.get(item.advertiser_id) || 'Advertiser',
  }))

  return (
    <AdminShell profileName={profile.full_name || 'Administrator'}>
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-7 sm:py-8">
        <div><p className="text-sm font-bold text-emerald-700">Revenue operations</p><h1 className="mt-1 text-3xl font-black">Subscriptions</h1><p className="mt-2 text-base text-zinc-600">Verify mobile-money payments and review subscription status. Admins do not participate in advertiser deals.</p></div>
        {error ? <p className="mt-6 rounded-md border border-red-300 bg-red-50 p-4 font-bold text-red-800" role="alert">Subscriptions could not be loaded. Check that the subscription migrations are applied.</p> : <div className="mt-6"><AdminSubscriptionsManager subscriptions={normalized} monthlyPrice={Number(settings?.monthly_subscription_price ?? 1000)} currency={settings?.currency ?? 'RWF'} /></div>}
      </div>
    </AdminShell>
  )
}
