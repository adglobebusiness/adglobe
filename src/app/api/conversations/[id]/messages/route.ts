import { NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'

const messageSchema = z.object({
  body: z.string().trim().min(1).max(3000),
})

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Sign in first.' }, { status: 401 })

  const { id } = await params
  const { data: conversation } = await supabase
    .from('conversations')
    .select('id,buyer_id,seller_id,advert_id')
    .eq('id', id)
    .maybeSingle()

  if (!conversation || (conversation.buyer_id !== user.id && conversation.seller_id !== user.id)) {
    return NextResponse.json({ error: 'Conversation not found.' }, { status: 404 })
  }

  const { data: messages } = await supabase
    .from('messages')
    .select('id,body,sender_id,read_at,created_at')
    .eq('conversation_id', id)
    .order('created_at', { ascending: true })

  await supabase
    .from('messages')
    .update({ read_at: new Date().toISOString() })
    .eq('conversation_id', id)
    .neq('sender_id', user.id)
    .is('read_at', null)

  return NextResponse.json({ messages: messages || [] })
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Sign in first.' }, { status: 401 })

  const parsed = messageSchema.safeParse(await request.json())
  if (!parsed.success) return NextResponse.json({ error: 'Enter a message of 1 to 3000 characters.' }, { status: 400 })

  const { id } = await params
  const { data: conversation } = await supabase
    .from('conversations')
    .select('id,buyer_id,seller_id')
    .eq('id', id)
    .maybeSingle()

  if (!conversation || (conversation.buyer_id !== user.id && conversation.seller_id !== user.id)) {
    return NextResponse.json({ error: 'Conversation not found.' }, { status: 404 })
  }

  const { data: message, error } = await supabase
    .from('messages')
    .insert({ conversation_id: id, sender_id: user.id, body: parsed.data.body })
    .select('id,body,sender_id,read_at,created_at')
    .single()

  if (error || !message) return NextResponse.json({ error: 'Message could not be sent.' }, { status: 500 })

  await supabase
    .from('conversations')
    .update({ last_message_at: new Date().toISOString() })
    .eq('id', id)

  return NextResponse.json({ message })
}
