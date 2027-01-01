import { NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'

const supportSchema = z.object({
  subject: z.string().trim().min(3).max(160),
  body: z.string().trim().min(10).max(5000),
})

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Sign in to contact support.' }, { status: 401 })

  const parsed = supportSchema.safeParse(await request.json())
  if (!parsed.success) return NextResponse.json({ error: 'Enter a subject and at least 10 characters.' }, { status: 400 })

  const { data: ticket, error } = await supabase.from('support_messages').insert({
    user_id: user.id,
    subject: parsed.data.subject,
    body: parsed.data.body,
  }).select('id').single()

  if (error || !ticket) return NextResponse.json({ error: 'Your support request could not be sent.' }, { status: 500 })
  return NextResponse.json({ success: true, id: ticket.id })
}
