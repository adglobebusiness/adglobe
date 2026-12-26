import { NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'

const advertSchema = z.object({
  title: z.string().trim().min(3).max(120),
  details: z.string().trim().min(10).max(3000),
  style: z.enum(['photos', 'videos', 'text']),
  categoryId: z.number().int().positive().nullable(),
  customCategory: z.string().trim().max(80).nullable(),
  country: z.string().trim().min(2).max(80),
  city: z.string().trim().max(80),
  price: z.number().finite().nonnegative().nullable(),
}).refine((value) => value.categoryId !== null || Boolean(value.customCategory), {
  message: 'A category or suggested category is required.',
})

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Sign in to submit an advert.' }, { status: 401 })
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (!profile || !['advertiser', 'admin'].includes(profile.role)) {
    return NextResponse.json({ error: 'Advertiser access is required.' }, { status: 403 })
  }

  const parsed = advertSchema.safeParse(await request.json())
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid advert.' }, { status: 400 })
  }

  const value = parsed.data

  const { error } = await supabase.from('adverts').insert({
    advertiser_id: user.id,
    title: value.title,
    details: value.details,
    style: value.style,
    category_id: value.categoryId,
    custom_category: value.customCategory,
    country: value.country,
    city: value.city || null,
    price: value.price,
    status: 'pending',
  })

  if (error) {
    return NextResponse.json({ error: 'The advert could not be submitted.' }, { status: 500 })
  }

  if (value.customCategory) {
    await supabase.from('category_requests').insert({
      requester_id: user.id,
      name: value.customCategory,
      country: value.country,
    })
  }

  return NextResponse.json({ success: true })
}
