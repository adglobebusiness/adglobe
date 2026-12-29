import Link from 'next/link'
import { redirect } from 'next/navigation'
import { connection } from 'next/server'
import { MessageCircle } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import AdvertiserShell from '@/components/dashboard/AdvertiserShell'

export const instant = false

export default async function MessagesPage() {
  await connection()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/sign-in')

  const { data: profile } = await supabase
    .from('profiles').select('full_name,role').eq('id', user.id).maybeSingle()

  const { data: conversations } = await supabase
    .from('conversations')
    .select('id,last_message_at,advert_id,buyer_id,seller_id')
    .or(`buyer_id.eq.${user.id},seller_id.eq.${user.id}`)
    .order('last_message_at', { ascending: false })

  return (
    <AdvertiserShell profileName={profile?.full_name || user.email?.split('@')[0] || 'Advertiser'}>
      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-7 sm:py-8">
        <div><p className="text-sm font-bold text-emerald-700">Direct communication</p><h1 className="mt-1 text-3xl font-black">Messages</h1></div>
        {conversations?.length ? <div className="mt-6 grid gap-3">{await Promise.all(conversations.map(async (conversation) => {
          const { data: advert } = await supabase.from('adverts').select('title').eq('id', conversation.advert_id).maybeSingle()
          const counterpartId = conversation.buyer_id === user.id ? conversation.seller_id : conversation.buyer_id
          const { data: counterpartProfile } = await supabase.from('profiles').select('full_name').eq('id', counterpartId).maybeSingle()
          const advertTitle = advert?.title || 'Advert conversation'
          const counterpart = counterpartProfile?.full_name
          return <Link key={conversation.id} href={`/advertiser/messages/${conversation.id}`} className="flex min-h-20 items-center gap-4 rounded-lg border border-zinc-200 bg-white p-4 shadow-sm"><span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-800"><MessageCircle size={22} /></span><span className="min-w-0 flex-1"><span className="block truncate font-black">{counterpart || 'Conversation'}</span><span className="mt-1 block truncate text-sm text-zinc-600">{advertTitle}</span></span></Link>
        }))}</div> : <div className="mt-6 rounded-lg border border-dashed border-zinc-300 bg-white px-5 py-12 text-center"><MessageCircle size={32} className="mx-auto text-emerald-700" /><h2 className="mt-3 text-xl font-black">No messages yet</h2><p className="mt-2 text-zinc-600">Buyer and seller conversations will appear here.</p><Link href="/adverts" className="mt-5 inline-flex min-h-12 items-center rounded-md bg-emerald-700 px-5 font-bold text-white">Browse adverts</Link></div>}
      </div>
    </AdvertiserShell>
  )
}
