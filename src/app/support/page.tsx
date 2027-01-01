import { redirect } from 'next/navigation'
import { connection } from 'next/server'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import SupportRequestForm from '@/components/SupportRequestForm'

export const instant = false

export default async function SupportPage() {
  await connection()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/sign-in')

  const { data: tickets, error } = await supabase
    .from('support_messages')
    .select('id,subject,body,status,admin_reply,created_at')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  return (
    <main className="min-h-screen bg-[#f4f6f2] px-4 py-8 sm:px-7">
      <div className="mx-auto max-w-7xl"><Link href="/" className="text-xl font-black text-emerald-800">Amamaza</Link><h1 className="mt-5 text-3xl font-black">Messages & Support</h1><p className="mt-2 mb-6 text-base text-zinc-600">Contact Amamaza support. This area is separate from buyer-seller chats.</p>{error ? <p className="rounded-md border border-red-300 bg-red-50 p-4 font-bold text-red-800" role="alert">Support requests could not be loaded. Apply the support migration.</p> : <SupportRequestForm tickets={tickets || []} />}</div>
    </main>
  )
}
