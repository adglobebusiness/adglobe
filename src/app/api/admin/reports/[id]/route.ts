import { NextResponse } from 'next/server'
import { z } from 'zod'
import { requireAdminApi } from '@/lib/admin/requireAdmin'

const actionSchema = z.object({ action: z.enum(['resolve', 'hide_advert']) })

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { supabase, response } = await requireAdminApi()
  if (response) return response

  const parsed = actionSchema.safeParse(await request.json())
  if (!parsed.success) return NextResponse.json({ error: 'Invalid report action.' }, { status: 400 })
  const { id } = await params

  const { data: report } = await supabase
    .from('advert_reports')
    .select('id,advert_id,resolved')
    .eq('id', id)
    .maybeSingle()

  if (!report || report.resolved) return NextResponse.json({ error: 'Open report not found.' }, { status: 404 })

  if (parsed.data.action === 'hide_advert') {
    const { error: advertError } = await supabase.from('adverts')
      .update({ is_hidden: true, hidden_reason: 'Hidden after user report', hidden_at: new Date().toISOString() })
      .eq('id', report.advert_id)
    if (advertError) return NextResponse.json({ error: 'The advert could not be hidden.' }, { status: 500 })
  }

  const { error } = await supabase.from('advert_reports').update({ resolved: true }).eq('id', id)
  if (error) return NextResponse.json({ error: 'The report could not be resolved.' }, { status: 500 })
  return NextResponse.json({ success: true })
}
