import { NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'

const editSchema = z.object({
  title: z.string().trim().min(3).max(120).optional(),
  details: z.string().trim().min(10).max(3000).optional(),
  country: z.string().trim().min(2).max(80).optional(),
  city: z.string().trim().max(80).optional(),
  price: z.number().finite().nonnegative().nullable().optional(),
  is_sold: z.boolean().optional(),
}).refine((value) => Object.keys(value).length > 0, {
  message: 'No advert changes were provided.',
})

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Sign in first.' }, { status: 401 })

  const parsed = editSchema.safeParse(await request.json())
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid advert.' }, { status: 400 })

  const { id } = await params
  const { error } = await supabase
    .from('adverts')
    .update({ ...parsed.data, ...(parsed.data.city !== undefined ? { city: parsed.data.city || null } : {}) })
    .eq('id', id)
    .eq('advertiser_id', user.id)

  if (error) return NextResponse.json({ error: 'The advert could not be updated.' }, { status: 500 })
  return NextResponse.json({ success: true })
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Sign in first.' }, { status: 401 })

  const { id } = await params
  const { error } = await supabase
    .from('adverts')
    .delete()
    .eq('id', id)
    .eq('advertiser_id', user.id)

  if (error) return NextResponse.json({ error: 'The advert could not be deleted.' }, { status: 500 })
  return NextResponse.json({ success: true })
}
