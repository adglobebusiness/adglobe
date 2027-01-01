import Link from 'next/link'
import { redirect } from 'next/navigation'
import { connection } from 'next/server'
import MemberNotificationsManager from '@/components/MemberNotificationsManager'
import { createClient } from '@/lib/supabase/server'

export const instant = false

export default async function MemberNotificationsPage() {
  await connection()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/sign-in')
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle()
  if (profile?.role !== 'member') redirect(profile?.role === 'advertiser' ? '/advertiser' : '/sign-in')

  const { data: notifications, error } = await supabase
    .from('member_notifications')
    .select('id,kind,title,body,href,read_at,created_at')
    .eq('member_id', user.id)
    .order('created_at', { ascending: false })
    .limit(100)

  return (
    <main className="min-h-screen bg-[#f4f6f2] px-4 py-6 sm:px-7 sm:py-8"><div className="mx-auto max-w-5xl"><div className="mb-6 flex items-center justify-between gap-3"><div><p className="text-sm font-bold text-emerald-700">Your updates</p><h1 className="mt-1 text-3xl font-black">Notifications</h1><p className="mt-2 text-base text-zinc-600">Messages and updates on adverts you saved.</p></div><Link href="/member" className="min-h-11 rounded-md border border-emerald-700 px-4 py-2.5 font-bold text-emerald-800">Member home</Link></div>{error ? <p className="rounded-md border border-red-300 bg-red-50 p-4 font-bold text-red-800" role="alert">Notifications could not be loaded. Apply the notifications migration.</p> : <MemberNotificationsManager notifications={notifications || []} />}</div></main>
  )
}
