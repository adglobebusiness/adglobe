import { redirect } from 'next/navigation'
import { connection } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import AdvertiserShell from '@/components/dashboard/AdvertiserShell'
import SubscriptionManager from '@/components/SubscriptionManager'

export const instant = false

export default async function SubscriptionPage() {
  await connection()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/sign-in')

  const { data: profile } = await supabase
    .from('profiles').select('full_name,role').eq('id', user.id).maybeSingle()
  if (profile?.role !== 'advertiser' && profile?.role !== 'admin' && user.user_metadata.role !== 'advertiser') redirect('/member')

  const { data: subscriptions, error } = await supabase
    .from('advertiser_subscriptions')
    .select('id,status,amount,currency,payment_number,reference,submitted_at,starts_at,expires_at,created_at')
    .eq('advertiser_id', user.id)
    .order('created_at', { ascending: false })
  const { data: settings } = await supabase
    .from('platform_settings')
    .select('monthly_subscription_price,currency')
    .eq('id', true)
    .maybeSingle()
  const monthlyPrice = Number(settings?.monthly_subscription_price || 1000)
  const currency = settings?.currency || 'RWF'

  return (
    <AdvertiserShell profileName={profile?.full_name || user.email?.split('@')[0] || 'Advertiser'}>
      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-7 sm:py-8">
        <div><p className="text-sm font-bold text-emerald-700">Advertising plan</p><h1 className="mt-1 text-3xl font-black">Subscription</h1><p className="mt-2 text-base text-zinc-600">{monthlyPrice.toLocaleString()} {currency} per month for advertising on Amamaza.</p></div>
        {error ? <p className="mt-5 rounded-md border border-red-300 bg-red-50 p-4 font-bold text-red-800" role="alert">Subscription could not be loaded.</p> : <div className="mt-6"><SubscriptionManager subscriptions={subscriptions || []} monthlyPrice={monthlyPrice} currency={currency} /></div>}
      </div>
    </AdvertiserShell>
  )
}
