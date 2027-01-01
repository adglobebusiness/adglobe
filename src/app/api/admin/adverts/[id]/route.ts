import { NextResponse } from 'next/server'
import { z } from 'zod'
import { requireAdminApi } from '@/lib/admin/requireAdmin'

const actionSchema = z.object({
  action: z.enum(['hide', 'unhide', 'delete']),
  reason: z.string().trim().max(500).optional(),
})

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { supabase, response } = await requireAdminApi()
  if (response) return response

  const parsed = actionSchema.safeParse(await request.json())
  if (!parsed.success) return NextResponse.json({ error: 'Invalid advert action.' }, { status: 400 })

  const { id } = await params
  const value = parsed.data

  if (value.action === 'delete') {
    const { error } = await supabase.from('adverts').delete().eq('id', id)
    if (error) return NextResponse.json({ error: 'The advert could not be deleted.' }, { status: 500 })
    return NextResponse.json({ success: true })
  }

  const hidden = value.action === 'hide'
  const { error } = await supabase
    .from('adverts')
    .update({
      is_hidden: hidden,
      hidden_reason: hidden ? value.reason || null : null,
      hidden_at: hidden ? new Date().toISOString() : null,
    })
    .eq('id', id)

  if (error) return NextResponse.json({ error: 'The advert visibility could not be updated.' }, { status: 500 })
  return NextResponse.json({ success: true })
}
