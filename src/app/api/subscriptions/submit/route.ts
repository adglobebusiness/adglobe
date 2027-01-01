import { NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'

const submitSchema = z.object({
  paymentNumber: z.string().trim().min(3).max(80),
  reference: z.string().trim().max(120),
})

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Sign in first.' }, { status: 401 })

  const { data: profile } = await supabase
    .from('profiles').select('role').eq('id', user.id).maybeSingle()
  if (!profile || !['advertiser', 'admin'].includes(profile.role)) {
    return NextResponse.json({ error: 'Advertiser access is required.' }, { status: 403 })
  }

  const parsed = submitSchema.safeParse(await request.json())
  if (!parsed.success) return NextResponse.json({ error: 'Enter a payment number and reference.' }, { status: 400 })

  const { data: existingPending } = await supabase
    .from('advertiser_subscriptions')
    .select('id')
    .eq('advertiser_id', user.id)
    .eq('status', 'pending')
    .maybeSingle()

  if (existingPending) {
    return NextResponse.json({ error: 'A subscription payment is already waiting for confirmation.' }, { status: 409 })
  }

  const { data: settings } = await supabase
    .from('platform_settings')
    .select('monthly_subscription_price,currency')
    .eq('id', true)
    .maybeSingle()

  const { error } = await supabase.from('advertiser_subscriptions').insert({
    advertiser_id: user.id,
    status: 'pending',
    amount: settings?.monthly_subscription_price ?? 1000,
    currency: settings?.currency ?? 'RWF',
    payment_number: parsed.data.paymentNumber,
    reference: parsed.data.reference,
    submitted_at: new Date().toISOString(),
  })

  if (error) return NextResponse.json({ error: 'Subscription payment could not be submitted.' }, { status: 500 })
  return NextResponse.json({ success: true })
}
