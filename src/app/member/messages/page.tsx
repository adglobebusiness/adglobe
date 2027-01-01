import Link from 'next/link'
import { redirect } from 'next/navigation'
import { connection } from 'next/server'
import { MessageCircle } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'

export const instant = false

export default async function MemberMessagesPage() {
  await connection()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/sign-in')
  const { data: profile } = await supabase.from('profiles').select('full_name,role').eq('id', user.id).maybeSingle()
  if (profile?.role !== 'member') redirect(profile?.role === 'advertiser' ? '/advertiser' : '/sign-in')

  const { data: conversations, error } = await supabase
    .from('conversations')
    .select('id,advert_id,seller_id,last_message_at')
    .eq('buyer_id', user.id)
    .order('last_message_at', { ascending: false })

  const conversationIds = (conversations || []).map((item) => item.id)
  const { data: unreadMessages } = conversationIds.length ? await supabase
    .from('messages')
    .select('id,conversation_id')
    .in('conversation_id', conversationIds)
    .neq('sender_id', user.id)
    .is('read_at', null) : { data: [] }

  const unreadCounts = new Map<string, number>()
  for (const item of unreadMessages || []) unreadCounts.set(item.conversation_id, (unreadCounts.get(item.conversation_id) || 0) + 1)

  const rows = await Promise.all((conversations || []).map(async (conversation) => {
    const [{ data: advert }, { data: seller }] = await Promise.all([
      supabase.from('adverts').select('title').eq('id', conversation.advert_id).maybeSingle(),
      supabase.from('profiles').select('full_name,business_name').eq('id', conversation.seller_id).maybeSingle(),
    ])
    return { ...conversation, title: advert?.title || 'Advert conversation', sellerName: seller?.business_name || seller?.full_name || 'Seller', unread: unreadCounts.get(conversation.id) || 0 }
  }))

  return (
    <main className="min-h-screen bg-[#f4f6f2] text-zinc-950">
      <header className="border-b border-zinc-200 bg-white"><div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-7"><Link href="/member" className="text-2xl font-black text-emerald-800">Amamaza</Link><Link href="/adverts" className="min-h-11 rounded-md border border-emerald-700 px-4 py-2.5 font-bold text-emerald-800">Browse</Link></div></header>
      <div className="mx-auto max-w-5xl px-4 py-7 sm:px-7"><p className="text-sm font-bold text-emerald-700">Your conversations</p><h1 className="mt-1 flex items-center gap-3 text-3xl font-black"><MessageCircle size={28} />Messages</h1><p className="mt-2 text-base text-zinc-600">Talk directly with advertisers about their adverts.</p>
        {error ? <p className="mt-6 rounded-md border border-red-300 bg-red-50 p-4 font-bold text-red-800" role="alert">Messages could not be loaded.</p> : rows.length ? <div className="mt-6 grid gap-3">{rows.map((item) => <Link key={item.id} href={`/member/messages/${item.id}`} className="flex min-h-20 items-center gap-4 rounded-lg border border-zinc-200 bg-white p-4 shadow-sm"><span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-800"><MessageCircle size={22} /></span><span className="min-w-0 flex-1"><span className="block truncate font-black">{item.sellerName}</span><span className="mt-1 block truncate text-sm text-zinc-600">{item.title}</span></span><span className="flex items-center gap-2 text-sm text-zinc-600">{item.unread > 0 && <span className="rounded-full bg-emerald-700 px-2.5 py-1 font-black text-white" aria-label={`${item.unread} unread messages`}>{item.unread}</span>}<time dateTime={item.last_message_at}>{new Date(item.last_message_at).toLocaleDateString()}</time></span></Link>)}</div> : <div className="mt-6 rounded-lg border border-dashed border-zinc-300 bg-white px-5 py-12 text-center"><MessageCircle size={32} className="mx-auto text-emerald-700" /><h2 className="mt-3 text-xl font-black">No seller messages yet</h2><p className="mt-2 text-zinc-600">Open an advert and start a chat with its seller.</p><Link href="/adverts" className="mt-5 inline-flex min-h-12 items-center rounded-md bg-emerald-700 px-5 font-bold text-white">Browse adverts</Link></div>}
      </div>
    </main>
  )
}
