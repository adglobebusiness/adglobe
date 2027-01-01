import { NextResponse } from 'next/server'
import { z } from 'zod'
import { requireAdminApi } from '@/lib/admin/requireAdmin'

const settingsSchema = z.object({
  siteName: z.string().trim().min(2).max(80),
  supportEmail: z.string().trim().email().or(z.literal('')),
  monthlySubscriptionPrice: z.number().finite().nonnegative().max(100000000),
  currency: z.enum(['RWF']),
  defaultLanguage: z.enum(['en', 'rw', 'fr']),
  enabledLanguages: z.array(z.enum(['en', 'rw', 'fr'])).min(1).max(3),
}).refine((value) => value.enabledLanguages.includes(value.defaultLanguage), {
  message: 'Default language must be enabled.',
})

export async function PATCH(request: Request) {
  const { supabase, user, response } = await requireAdminApi()
  if (response) return response

  const parsed = settingsSchema.safeParse(await request.json())
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid settings.' }, { status: 400 })

  const value = parsed.data
  const { error } = await supabase.from('platform_settings').upsert({
    id: true,
    site_name: value.siteName,
    support_email: value.supportEmail || null,
    monthly_subscription_price: value.monthlySubscriptionPrice,
    currency: value.currency,
    default_language: value.defaultLanguage,
    enabled_languages: value.enabledLanguages,
    updated_by: user?.id,
    updated_at: new Date().toISOString(),
  }, { onConflict: 'id' })

  if (error) return NextResponse.json({ error: 'Settings could not be saved.' }, { status: 500 })
  return NextResponse.json({ success: true })
}
