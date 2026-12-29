import Link from 'next/link'
import { redirect, notFound } from 'next/navigation'
import { connection } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import AdvertiserShell from '@/components/dashboard/AdvertiserShell'
import ChatThread from '@/components/ChatThread'

export const instant = false

export default async function ConversationPage({ params }: { params: Promise<{ id: string }> }) {
  await connection()
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/sign-in')

  const { data: profile } = await supabase
    .from('profiles').select('full_name,role').eq('id', user.id).maybeSingle()

  const { data: conversation } = await supabase
    .from('conversations')
    .select('id,buyer_id,seller_id,advert_id')
    .eq('id', id)
    .maybeSingle()

  if (!conversation || (conversation.buyer_id !== user.id && conversation.seller_id !== user.id)) notFound()

  const { data: advert } = await supabase
    .from('adverts').select('title').eq('id', conversation.advert_id).maybeSingle()
  const advertTitle = advert?.title || 'Advert conversation'

  return (
    <AdvertiserShell profileName={profile?.full_name || user.email?.split('@')[0] || 'Advertiser'}>
      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-7 sm:py-8">
        <Link href="/advertiser/messages" className="font-bold text-emerald-800">← All messages</Link>
        <div className="mt-4 mb-5"><p className="text-sm font-bold text-emerald-700">Conversation</p><h1 className="mt-1 text-2xl font-black">{advertTitle}</h1></div>
        <ChatThread conversationId={conversation.id} currentUserId={user.id} />
      </div>
    </AdvertiserShell>
  )
}
