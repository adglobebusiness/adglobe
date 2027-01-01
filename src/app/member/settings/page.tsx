import Link from 'next/link'
import { redirect } from 'next/navigation'
import { connection } from 'next/server'
import { UserRound } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import MemberSettingsForm from '@/components/MemberSettingsForm'

type Language = 'en' | 'rw' | 'fr'

function suggestLanguage(country: string): Language {
  const normalized = country.trim().toLowerCase()
  if (normalized === 'rwanda' || normalized === 'rwanda (rw)') return 'rw'
  const frenchSpeakingCountries = ['france', 'burundi', 'democratic republic of the congo', 'democratic republic of congo', 'senegal', 'cameroon', 'ivory coast', 'côte d’ivoire', 'madagascar', 'benin', 'togo', 'mali', 'niger', 'chad', 'guinea']
  if (frenchSpeakingCountries.includes(normalized)) return 'fr'
  return 'en'
}

export const instant = false

export default async function MemberSettingsPage() {
  await connection()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/sign-in')
  const { data: profile } = await supabase.from('profiles').select('id,full_name,country,city,phone,language,logo_path,role').eq('id', user.id).maybeSingle()
  if (!profile || profile.role !== 'member') redirect(profile?.role === 'advertiser' ? '/advertiser' : '/sign-in')

  const settingsProfile = {
    id: profile.id,
    full_name: profile.full_name || '',
    country: profile.country || '',
    city: profile.city,
    phone: profile.phone,
    language: (profile.language || 'en') as Language,
    logo_path: profile.logo_path,
  }

  return (
    <main className="min-h-screen bg-[#f4f6f2] px-4 py-6 sm:px-7 sm:py-8"><div className="mx-auto max-w-5xl"><div className="mb-6 flex items-center justify-between gap-3"><div><p className="text-sm font-bold text-emerald-700">Account preferences</p><h1 className="mt-1 flex items-center gap-3 text-3xl font-black"><UserRound size={27} />Profile & Settings</h1></div><Link href="/member" className="min-h-11 rounded-md border border-emerald-700 px-4 py-2.5 font-bold text-emerald-800">Member home</Link></div><MemberSettingsForm profile={settingsProfile} suggestedLanguage={suggestLanguage(profile.country || '')} /></div></main>
  )
}
