import { NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'

const startSchema = z.object({
  advertId: z.string().uuid(),
})

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Sign in to start a conversation.' }, { status: 401 })

  const parsed = startSchema.safeParse(await request.json())
  if (!parsed.success) return NextResponse.json({ error: 'Invalid advert.' }, { status: 400 })

  const { data: advert } = await supabase
    .from('adverts')
    .select('id,advertiser_id,status,is_sold')
    .eq('id', parsed.data.advertId)
    .maybeSingle()

  if (!advert || advert.status !== 'approved' || advert.is_sold) {
    return NextResponse.json({ error: 'This advert is not available for chat.' }, { status: 404 })
  }
  if (advert.advertiser_id === user.id) {
    return NextResponse.json({ error: 'You cannot start a chat with yourself.' }, { status: 400 })
  }

  const { data: existing } = await supabase
    .from('conversations')
    .select('id')
    .eq('advert_id', advert.id)
    .eq('buyer_id', user.id)
    .maybeSingle()

  if (existing) return NextResponse.json({ success: true, conversationId: existing.id })

  const { data: conversation, error } = await supabase
    .from('conversations')
    .insert({ advert_id: advert.id, buyer_id: user.id, seller_id: advert.advertiser_id })
    .select('id')
    .single()

  if (error || !conversation) {
    return NextResponse.json({ error: 'The conversation could not be started.' }, { status: 500 })
  }

  return NextResponse.json({ success: true, conversationId: conversation.id })
}
