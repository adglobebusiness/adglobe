import { NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'

const profileSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  country: z.string().trim().min(2).max(80),
  city: z.string().trim().max(80),
})

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Please sign in.' }, { status: 401 })

  const parsed = profileSchema.safeParse(await request.json())
  if (!parsed.success) return NextResponse.json({ error: 'Invalid profile details.' }, { status: 400 })

  const value = parsed.data
  const { error } = await supabase
    .from('profiles')
    .update({
      full_name: value.fullName,
      country: value.country,
      city: value.city || null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', user.id)

  if (error) return NextResponse.json({ error: 'Profile could not be updated.' }, { status: 500 })

  await supabase.auth.updateUser({
    data: { full_name: value.fullName, country: value.country, city: value.city },
  })

  return NextResponse.json({ success: true })
}
