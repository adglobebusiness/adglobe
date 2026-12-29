import { NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'

const confirmSchema = z.object({
  status: z.enum(['confirmed', 'rejected']),
})

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Sign in first.' }, { status: 401 })

  const parsed = confirmSchema.safeParse(await request.json())
  if (!parsed.success) return NextResponse.json({ error: 'Choose confirmed or rejected.' }, { status: 400 })

  const { id } = await params
  const { data: payment } = await supabase
    .from('advert_payments')
    .select('id,advert_id,seller_id,status')
    .eq('id', id)
    .maybeSingle()

  if (!payment || payment.seller_id !== user.id) {
    return NextResponse.json({ error: 'Payment not found.' }, { status: 404 })
  }
  if (payment.status !== 'pending') {
    return NextResponse.json({ error: 'This payment has already been reviewed.' }, { status: 409 })
  }

  const confirmedAt = parsed.data.status === 'confirmed' ? new Date().toISOString() : null
  const { error: paymentError } = await supabase
    .from('advert_payments')
    .update({ status: parsed.data.status, confirmed_at: confirmedAt })
    .eq('id', id)
    .eq('seller_id', user.id)

  if (paymentError) return NextResponse.json({ error: 'The payment status could not be updated.' }, { status: 500 })

  if (parsed.data.status === 'confirmed') {
    const { error: advertError } = await supabase
      .from('adverts')
      .update({ is_sold: true })
      .eq('id', payment.advert_id)
      .eq('advertiser_id', user.id)

    if (advertError) return NextResponse.json({ error: 'Payment was confirmed but the advert could not be marked sold.' }, { status: 500 })
  }

  return NextResponse.json({ success: true })
}
