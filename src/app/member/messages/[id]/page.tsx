import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { connection } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import ChatThread from '@/components/ChatThread'

export const instant = false

export default async function MemberConversationPage({ params }: { params: Promise<{ id: string }> }) {
  await connection()
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/sign-in')
  const { data: profile } = await supabase.from('profiles').select('full_name,role').eq('id', user.id).maybeSingle()
  if (profile?.role !== 'member') redirect(profile?.role === 'advertiser' ? '/advertiser' : '/sign-in')

  const { data: conversation } = await supabase
    .from('conversations')
    .select('id,buyer_id,seller_id,advert_id')
    .eq('id', id)
    .eq('buyer_id', user.id)
    .maybeSingle()
  if (!conversation) notFound()

  const [{ data: advert }, { data: seller }] = await Promise.all([
    supabase.from('adverts').select('title').eq('id', conversation.advert_id).maybeSingle(),
    supabase.from('profiles').select('full_name,business_name').eq('id', conversation.seller_id).maybeSingle(),
  ])

  return (
    <main className="min-h-screen bg-[#f4f6f2] px-4 py-6 sm:px-7">
      <div className="mx-auto max-w-5xl"><Link href="/member/messages" className="font-bold text-emerald-800">← All messages</Link><div className="mb-5 mt-4"><p className="text-sm font-bold text-emerald-700">Chat with {seller?.business_name || seller?.full_name || 'seller'}</p><h1 className="mt-1 text-2xl font-black">{advert?.title || 'Advert conversation'}</h1></div><ChatThread conversationId={conversation.id} currentUserId={user.id} /></div>
    </main>
  )
}
