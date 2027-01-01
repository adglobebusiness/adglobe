import { NextResponse } from 'next/server'
import { z } from 'zod'
import { requireAdminApi } from '@/lib/admin/requireAdmin'

const replySchema = z.object({
  action: z.enum(['reply', 'close']),
  reply: z.string().trim().max(5000).optional(),
}).refine((value) => value.action !== 'reply' || Boolean(value.reply && value.reply.length >= 2), {
  message: 'Enter a reply of at least 2 characters.',
})

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { supabase, user, response } = await requireAdminApi()
  if (response) return response

  const parsed = replySchema.safeParse(await request.json())
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid support action.' }, { status: 400 })

  const { id } = await params
  const update = parsed.data.action === 'close'
    ? { status: 'closed' }
    : { status: 'replied', admin_reply: parsed.data.reply, replied_by: user?.id, replied_at: new Date().toISOString() }

  const { error } = await supabase.from('support_messages').update({ ...update, updated_at: new Date().toISOString() }).eq('id', id)
  if (error) return NextResponse.json({ error: 'Support request could not be updated.' }, { status: 500 })
  return NextResponse.json({ success: true })
}
