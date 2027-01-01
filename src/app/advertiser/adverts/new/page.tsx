import Link from 'next/link'
import { redirect } from 'next/navigation'
import AdvertWizard from '@/components/AdvertWizard'
import { createClient } from '@/lib/supabase/server'
import { connection } from 'next/server'

export const instant = false

export default async function NewAdvertPage() {
  await connection()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/sign-in')

  const { data: profile } = await supabase
    .from('profiles').select('role').eq('id', user.id).maybeSingle()
  if (profile?.role !== 'advertiser' && profile?.role !== 'admin' && user.user_metadata.role !== 'advertiser') {
    redirect('/member')
  }

  if (profile?.role !== 'admin') {
    const { data: activeSubscription } = await supabase
      .from('advertiser_subscriptions')
      .select('id')
      .eq('advertiser_id', user.id)
      .eq('status', 'active')
      .gt('expires_at', new Date().toISOString())
      .limit(1)
      .maybeSingle()
    if (!activeSubscription) redirect('/advertiser/subscription')
  }

  const { data: dbCategories } = await supabase
    .from('categories')
    .select('id,name')
    .eq('approved', true)
    .order('name')

  const fallbackCategories = [
    { id: 1, name: 'Shopping and Fashion' },
    { id: 2, name: 'Electronics' },
    { id: 3, name: 'Food and Farming' },
    { id: 4, name: 'Property' },
    { id: 5, name: 'Vehicles' },
    { id: 6, name: 'Home and Repair Services' },
    { id: 7, name: 'Professional Services' },
    { id: 8, name: 'Transport' },
    { id: 9, name: 'Jobs' },
    { id: 10, name: 'Education' },
    { id: 11, name: 'Health and Beauty' },
    { id: 12, name: 'Travel and Hotels' },
    { id: 13, name: 'Arts, Artists and Entertainment' },
    { id: 14, name: 'Sports' },
    { id: 15, name: 'Industry and Wholesale' },
    { id: 16, name: 'Community, Charity and Religion' },
    { id: 17, name: 'Events' },
    { id: 18, name: 'Other' },
  ]
  const categories = dbCategories?.length ? dbCategories : fallbackCategories

  return (
    <main className="min-h-screen bg-[#f7f8f5] px-5 py-8 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <Link href="/advertiser" className="font-bold text-emerald-800">← Advertiser dashboard</Link>
            <h1 className="mt-3 text-4xl font-black">Create advert</h1>
          </div>
          <span className="rounded-md border border-emerald-300 bg-emerald-50 px-3 py-2 text-sm font-bold text-emerald-900">Publishes immediately</span>
        </div>
        <AdvertWizard categories={categories || []} />
      </div>
    </main>
  )
}
