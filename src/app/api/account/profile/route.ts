import { NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'

const profileSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  businessName: z.string().trim().max(100),
  country: z.string().trim().min(2).max(80),
  city: z.string().trim().max(80),
  phone: z.string().trim().max(40),
  whatsapp: z.string().trim().max(40),
  email: z.string().trim().email().or(z.literal('')).optional(),
  mapLocation: z.string().trim().max(500),
  language: z.enum(['en', 'rw', 'fr']),
  logoPath: z.string().trim().max(500).optional(),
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
      business_name: value.businessName || null,
      country: value.country,
      city: value.city || null,
      phone: value.phone || null,
      whatsapp: value.whatsapp || null,
      email: value.email || null,
      map_location: value.mapLocation || null,
      language: value.language,
      logo_path: value.logoPath || null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', user.id)

  if (error) return NextResponse.json({ error: 'Profile could not be updated.' }, { status: 500 })

  await supabase.auth.updateUser({
    data: { full_name: value.fullName, country: value.country, city: value.city, language: value.language },
  })

  return NextResponse.json({ success: true })
}
