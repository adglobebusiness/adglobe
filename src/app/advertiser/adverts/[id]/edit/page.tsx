import Link from 'next/link'
import { redirect, notFound } from 'next/navigation'
import { connection } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import EditAdvertForm from '@/components/EditAdvertForm'

export const instant = false

export default async function EditAdvertPage({ params }: { params: Promise<{ id: string }> }) {
  await connection()
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/sign-in')

  const { data: advert } = await supabase
    .from('adverts')
    .select('id,title,details,country,city,price')
    .eq('id', id)
    .eq('advertiser_id', user.id)
    .maybeSingle()

  if (!advert) notFound()

  return (
    <main className="min-h-screen bg-[#f7f8f5] px-5 py-8 sm:px-8">
      <div className="mx-auto max-w-3xl">
        <Link href={`/advertiser/adverts/${id}`} className="font-bold text-emerald-800">← Back to advert</Link>
        <h1 className="mt-4 text-4xl font-black">Edit advert</h1>
        <EditAdvertForm advert={advert} />
      </div>
    </main>
  )
}
