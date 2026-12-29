import { redirect } from 'next/navigation'
import { connection } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import AdvertiserShell from '@/components/dashboard/AdvertiserShell'
import AdvertiserSettingsForm from '@/components/AdvertiserSettingsForm'

export const instant = false

export default async function SettingsPage() {
  await connection()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/sign-in')

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name,business_name,country,city,phone,whatsapp,email,map_location,language,logo_path,role')
    .eq('id', user.id)
    .maybeSingle()

  if (!profile) redirect('/member')
  if (profile.role !== 'advertiser' && profile.role !== 'admin' && user.user_metadata.role !== 'advertiser') redirect('/member')

  return (
    <AdvertiserShell profileName={profile.full_name || user.email?.split('@')[0] || 'Advertiser'}>
      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-7 sm:py-8">
        <div><p className="text-sm font-bold text-emerald-700">Account preferences</p><h1 className="mt-1 text-3xl font-black">Profile & Settings</h1><p className="mt-2 text-base text-zinc-600">Manage your business identity, contacts and preferred language.</p></div>
        <div className="mt-6"><AdvertiserSettingsForm profile={profile} /></div>
      </div>
    </AdvertiserShell>
  )
}
