import { NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'

const reportSchema = z.object({
  reason: z.string().trim().min(3).max(120),
  details: z.string().trim().max(1000),
})

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Sign in to report an advert.' }, { status: 401 })

  const parsed = reportSchema.safeParse(await request.json())
  if (!parsed.success) return NextResponse.json({ error: 'Invalid report.' }, { status: 400 })

  const { id } = await params
  const { error } = await supabase.from('advert_reports').insert({
    advert_id: id,
    reporter_id: user.id,
    ...parsed.data,
  })

  if (error) return NextResponse.json({ error: 'The report could not be submitted.' }, { status: 500 })
  return NextResponse.json({ success: true })
}
