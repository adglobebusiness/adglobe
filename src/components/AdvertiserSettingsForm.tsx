'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

type Profile = {
  full_name: string
  business_name: string | null
  country: string
  city: string | null
  phone: string | null
  whatsapp: string | null
  email: string | null
  map_location: string | null
  language: 'en' | 'rw' | 'fr'
  logo_path: string | null
}

export default function AdvertiserSettingsForm({ profile }: { profile: Profile }) {
  const [fullName, setFullName] = useState(profile.full_name)
  const [businessName, setBusinessName] = useState(profile.business_name || '')
  const [country, setCountry] = useState(profile.country)
  const [city, setCity] = useState(profile.city || '')
  const [phone, setPhone] = useState(profile.phone || '')
  const [whatsapp, setWhatsapp] = useState(profile.whatsapp || '')
  const [email, setEmail] = useState(profile.email || '')
  const [mapLocation, setMapLocation] = useState(profile.map_location || '')
  const [language, setLanguage] = useState(profile.language)
  const [logoPath, setLogoPath] = useState(profile.logo_path || '')
  const [logoFile, setLogoFile] = useState<File | null>(null)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setMessage('')

    let nextLogoPath = logoPath
    if (logoFile) {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        setMessage('Sign in again before uploading your logo.')
        setLoading(false)
        return
      }
      const extension = logoFile.name.split('.').pop()?.toLowerCase() || 'jpg'
      const path = `${user.id}/logo.${extension}`
      const { error: uploadError } = await supabase.storage.from('profile-assets').upload(path, logoFile, { upsert: true, contentType: logoFile.type })
      if (uploadError) {
        setMessage('The logo could not be uploaded.')
        setLoading(false)
        return
      }
      nextLogoPath = path
    }

    const response = await fetch('/api/account/profile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fullName, businessName, country, city, phone, whatsapp, email, mapLocation, language, logoPath: nextLogoPath }),
    })
    const result = await response.json()
    if (response.ok) {
      localStorage.setItem('amamaza-language', language)
      document.documentElement.lang = language
      setLogoPath(nextLogoPath)
      setMessage('Settings saved.')
    } else setMessage(result.error || 'Settings could not be saved.')
    setLoading(false)
  }

  return (
    <form onSubmit={submit} className="grid gap-6">
      <section className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm"><h2 className="text-xl font-black">Business identity</h2><div className="mt-5 grid gap-4 sm:grid-cols-2"><label className="grid gap-2 font-bold">Full name<input value={fullName} onChange={(event) => setFullName(event.target.value)} required className="h-12 rounded-md border border-zinc-300 px-4" /></label><label className="grid gap-2 font-bold">Business name<input value={businessName} onChange={(event) => setBusinessName(event.target.value)} maxLength={100} className="h-12 rounded-md border border-zinc-300 px-4" /></label></div><label className="mt-4 grid gap-2 font-bold">Business logo<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setLogoFile(event.target.files?.[0] || null)} className="block w-full rounded-md border border-zinc-300 p-2 file:mr-3 file:rounded-md file:border-0 file:bg-emerald-700 file:px-4 file:py-2 file:font-bold file:text-white" /><span className="text-sm font-normal text-zinc-600">JPG, PNG or WebP, up to 5 MB.</span></label></section>

      <section className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm"><h2 className="text-xl font-black">Location and contacts</h2><div className="mt-5 grid gap-4 sm:grid-cols-2"><label className="grid gap-2 font-bold">Country<input value={country} onChange={(event) => setCountry(event.target.value)} required className="h-12 rounded-md border border-zinc-300 px-4" /></label><label className="grid gap-2 font-bold">City<input value={city} onChange={(event) => setCity(event.target.value)} className="h-12 rounded-md border border-zinc-300 px-4" /></label><label className="grid gap-2 font-bold">Phone<input value={phone} onChange={(event) => setPhone(event.target.value)} inputMode="tel" className="h-12 rounded-md border border-zinc-300 px-4" /></label><label className="grid gap-2 font-bold">WhatsApp<input value={whatsapp} onChange={(event) => setWhatsapp(event.target.value)} inputMode="tel" className="h-12 rounded-md border border-zinc-300 px-4" /></label><label className="grid gap-2 font-bold">Email<input value={email} onChange={(event) => setEmail(event.target.value)} type="email" className="h-12 rounded-md border border-zinc-300 px-4" /></label><label className="grid gap-2 font-bold">Map location / area<input value={mapLocation} onChange={(event) => setMapLocation(event.target.value)} className="h-12 rounded-md border border-zinc-300 px-4" /></label></div></section>

      <section className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm"><h2 className="text-xl font-black">Language</h2><label className="mt-4 grid max-w-sm gap-2 font-bold">Preferred language<select value={language} onChange={(event) => setLanguage(event.target.value as 'en' | 'rw' | 'fr')} className="h-12 rounded-md border border-zinc-300 px-4"><option value="en">English</option><option value="rw">Kinyarwanda</option><option value="fr">French</option></select></label></section>

      {message && <p className="rounded-md border border-zinc-300 bg-white p-3 font-bold" role="status">{message}</p>}
      <button disabled={loading} className="min-h-12 self-start rounded-md bg-emerald-700 px-5 font-bold text-white disabled:opacity-60">{loading ? 'Saving...' : 'Save settings'}</button>
    </form>
  )
}
