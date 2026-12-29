import Link from 'next/link'
import { redirect } from 'next/navigation'
import { connection } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import AdvertiserShell from '@/components/dashboard/AdvertiserShell'
import PaymentsManager from '@/components/PaymentsManager'

export const instant = false

export default async function PaymentsPage() {
  await connection()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/sign-in')

  const { data: profile } = await supabase
    .from('profiles').select('full_name,role').eq('id', user.id).maybeSingle()
  if (profile?.role !== 'advertiser' && profile?.role !== 'admin' && user.user_metadata.role !== 'advertiser') redirect('/member')

  const { data: payments, error } = await supabase
    .from('advert_payments')
    .select('id,amount,currency,status,payment_number,reference,created_at,adverts(title)')
    .eq('seller_id', user.id)
    .order('created_at', { ascending: false })

  const normalizedPayments = (payments || []).map((payment) => ({
    id: payment.id,
    amount: Number(payment.amount),
    currency: payment.currency,
    status: payment.status as 'pending' | 'confirmed' | 'rejected',
    payment_number: payment.payment_number,
    reference: payment.reference,
    created_at: payment.created_at,
    adverts: Array.isArray(payment.adverts) ? payment.adverts[0] || null : payment.adverts,
  }))

  return (
    <AdvertiserShell profileName={profile?.full_name || user.email?.split('@')[0] || 'Advertiser'}>
      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-7 sm:py-8">
        <div><p className="text-sm font-bold text-emerald-700">Direct buyer payments</p><h1 className="mt-1 text-3xl font-black">Payments Received</h1><p className="mt-2 text-base text-zinc-600">Confirm payments only after checking your mobile-money account.</p></div>
        {error ? <p className="mt-5 rounded-md border border-red-300 bg-red-50 p-4 font-bold text-red-800" role="alert">Payments could not be loaded.</p> : <PaymentsManager payments={normalizedPayments} />}
        <div className="mt-6"><Link href="/advertiser/adverts" className="text-sm font-bold text-emerald-800 underline underline-offset-4">View adverts</Link></div>
      </div>
    </AdvertiserShell>
  )
}
