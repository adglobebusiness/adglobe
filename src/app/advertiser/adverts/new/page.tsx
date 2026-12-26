import Link from 'next/link'
import AdvertCreateForm from '@/components/AdvertCreateForm'
import { createClient } from '@/lib/supabase/server'

export const instant = false

export default async function NewAdvertPage() {
  const supabase = await createClient()
  const { data: categories } = await supabase
    .from('categories')
    .select('id,name')
    .eq('approved', true)
    .order('name')

  return (
    <main className="min-h-screen bg-[#f7f8f5] px-5 py-8 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <Link href="/advertiser" className="font-bold text-emerald-800">← Advertiser dashboard</Link>
            <h1 className="mt-3 text-4xl font-black">Create advert</h1>
          </div>
          <span className="rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-sm font-bold text-amber-900">Pending review</span>
        </div>
        <AdvertCreateForm categories={categories || []} />
      </div>
    </main>
  )
}
