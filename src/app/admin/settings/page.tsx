import { connection } from 'next/server'
import AdminShell from '@/components/admin/AdminShell'
import AdminSettingsForm from '@/components/admin/AdminSettingsForm'
import { requireAdminPage } from '@/lib/admin/requireAdmin'

export const instant = false

export default async function AdminSettingsPage() {
  await connection()
  const { supabase, profile } = await requireAdminPage()
  const { data: settings, error } = await supabase
    .from('platform_settings')
    .select('site_name,support_email,monthly_subscription_price,currency,default_language,enabled_languages')
    .eq('id', true)
    .maybeSingle()

  const defaults = {
    site_name: 'Amamaza',
    support_email: null,
    monthly_subscription_price: 1000,
    currency: 'RWF',
    default_language: 'en' as const,
    enabled_languages: ['en', 'rw', 'fr'] as ('en' | 'rw' | 'fr')[],
  }

  return (
    <AdminShell profileName={profile.full_name || 'Administrator'}>
      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-7 sm:py-8"><div><p className="text-sm font-bold text-emerald-700">Platform configuration</p><h1 className="mt-1 text-3xl font-black">Settings</h1><p className="mt-2 text-base text-zinc-600">Manage site identity, subscription pricing and available languages.</p></div>{error ? <p className="mt-6 rounded-md border border-amber-300 bg-amber-50 p-4 text-amber-950">Using defaults because the platform settings table is not available yet. Run the settings migration to persist changes.</p> : null}<div className="mt-6"><AdminSettingsForm settings={settings || defaults} /></div></div>
    </AdminShell>
  )
}
