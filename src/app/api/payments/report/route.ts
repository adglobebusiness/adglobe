import { NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'

const reportSchema = z.object({
  advertId: z.string().uuid(),
  amount: z.number().finite().nonnegative(),
  paymentNumber: z.string().trim().max(80).optional(),
  reference: z.string().trim().max(120).optional(),
})

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Sign in to report a payment.' }, { status: 401 })

  const parsed = reportSchema.safeParse(await request.json())
  if (!parsed.success) return NextResponse.json({ error: 'Enter a valid amount and advert.' }, { status: 400 })

  const { data: advert } = await supabase
    .from('adverts')
    .select('id,advertiser_id,status,is_sold')
    .eq('id', parsed.data.advertId)
    .maybeSingle()

  if (!advert || advert.status !== 'approved' || advert.is_sold) {
    return NextResponse.json({ error: 'This advert is not available for payment.' }, { status: 404 })
  }

  const { error } = await supabase.from('advert_payments').insert({
    advert_id: advert.id,
    seller_id: advert.advertiser_id,
    buyer_id: user.id,
    amount: parsed.data.amount,
    currency: 'RWF',
    payment_number: parsed.data.paymentNumber || null,
    reference: parsed.data.reference || null,
  })

  if (error) return NextResponse.json({ error: 'Payment could not be reported.' }, { status: 500 })
  return NextResponse.json({ success: true })
}
