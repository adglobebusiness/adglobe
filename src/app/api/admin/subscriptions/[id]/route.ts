import { NextResponse } from 'next/server'
import { z } from 'zod'
import { requireAdminApi } from '@/lib/admin/requireAdmin'

const reviewSchema = z.object({
  action: z.enum(['confirm', 'reject']),
})

function addCalendarMonth(date: Date) {
  const year = date.getUTCFullYear()
  const month = date.getUTCMonth()
  const day = date.getUTCDate()
  const targetMonthStart = new Date(Date.UTC(year, month + 1, 1, date.getUTCHours(), date.getUTCMinutes(), date.getUTCSeconds(), date.getUTCMilliseconds()))
  const lastDay = new Date(Date.UTC(year, month + 2, 0)).getUTCDate()
  targetMonthStart.setUTCDate(Math.min(day, lastDay))
  return targetMonthStart
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { supabase, response } = await requireAdminApi()
  if (response) return response

  const parsed = reviewSchema.safeParse(await request.json())
  if (!parsed.success) return NextResponse.json({ error: 'Choose confirm or reject.' }, { status: 400 })

  const { id } = await params
  const { data: subscription } = await supabase
    .from('advertiser_subscriptions')
    .select('id,advertiser_id,status,starts_at,expires_at')
    .eq('id', id)
    .maybeSingle()

  if (!subscription || subscription.status !== 'pending') {
    return NextResponse.json({ error: 'Pending subscription payment not found.' }, { status: 404 })
  }

  if (parsed.data.action === 'reject') {
    const { error } = await supabase.from('advertiser_subscriptions')
      .update({ status: 'rejected' })
      .eq('id', id)
    if (error) return NextResponse.json({ error: 'Subscription could not be rejected.' }, { status: 500 })
    return NextResponse.json({ success: true })
  }

  const now = new Date()
  const { data: currentSubscription } = await supabase
    .from('advertiser_subscriptions')
    .select('expires_at')
    .eq('advertiser_id', subscription.advertiser_id)
    .eq('status', 'active')
    .gt('expires_at', now.toISOString())
    .order('expires_at', { ascending: false })
    .limit(1)
    .maybeSingle()
  const currentExpiry = currentSubscription?.expires_at ? new Date(currentSubscription.expires_at) : null
  const startsAt = currentExpiry && currentExpiry > now ? currentExpiry : now
  const expiresAt = addCalendarMonth(startsAt)
  const confirmedAt = now.toISOString()

  const { error: advertsError } = await supabase.from('adverts')
    .update({ expires_at: expiresAt.toISOString() })
    .eq('advertiser_id', subscription.advertiser_id)
    .eq('is_sold', false)

  if (advertsError) return NextResponse.json({ error: 'Advert expiry dates could not be refreshed; subscription remains pending.' }, { status: 500 })

  const { error: subscriptionError } = await supabase.from('advertiser_subscriptions')
    .update({ status: 'active', starts_at: startsAt.toISOString(), expires_at: expiresAt.toISOString(), confirmed_at: confirmedAt })
    .eq('id', id)

  if (subscriptionError) return NextResponse.json({ error: 'Advert dates were refreshed, but the subscription could not be activated.' }, { status: 500 })
  return NextResponse.json({ success: true, expiresAt: expiresAt.toISOString() })
}
