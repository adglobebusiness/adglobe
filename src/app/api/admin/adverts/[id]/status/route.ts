import { NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'

const statusSchema = z.object({
  status: z.enum(['approved', 'rejected']),
  reason: z.string().trim().max(500).optional(),
})

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Please sign in.' }, { status: 401 })

  const { data: profile } = await supabase
    .from('profiles').select('role').eq('id', user.id).maybeSingle()
  if (profile?.role !== 'admin') {
    return NextResponse.json({ error: 'Admin access is required.' }, { status: 403 })
  }

  const parsed = statusSchema.safeParse(await request.json())
  if (!parsed.success) return NextResponse.json({ error: 'Invalid review status.' }, { status: 400 })

  const { id } = await params
  const value = parsed.data
  const { error } = await supabase.from('adverts').update({
    status: value.status,
    approved_at: value.status === 'approved' ? new Date().toISOString() : null,
    rejected_reason: value.status === 'rejected' ? value.reason || null : null,
  }).eq('id', id)

  if (error) return NextResponse.json({ error: 'The advert status could not be updated.' }, { status: 500 })
  return NextResponse.json({ success: true })
}
