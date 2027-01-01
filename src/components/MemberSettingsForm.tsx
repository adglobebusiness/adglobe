'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import en from '@/locales/en.json'
import rw from '@/locales/rw.json'
import fr from '@/locales/fr.json'

type Language = 'en' | 'rw' | 'fr'
type Profile = {
  id: string
  full_name: string
  country: string
  city: string | null
  phone: string | null
  language: Language
  logo_path: string | null
}

const dictionaries = { en, rw, fr }

export default function MemberSettingsForm({ profile, suggestedLanguage }: { profile: Profile; suggestedLanguage: Language }) {
  const [language, setLanguage] = useState<Language>(profile.language || suggestedLanguage)
  const [fullName, setFullName] = useState(profile.full_name)
  const [country, setCountry] = useState(profile.country)
  const [city, setCity] = useState(profile.city || '')
  const [phone, setPhone] = useState(profile.phone || '')
  const [logoPath, setLogoPath] = useState(profile.logo_path || '')
  const [photo, setPhoto] = useState<File | null>(null)
  const [saveMessage, setSaveMessage] = useState('')
  const [saveError, setSaveError] = useState(false)
  const [saving, setSaving] = useState(false)
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordMessage, setPasswordMessage] = useState('')
  const [passwordError, setPasswordError] = useState(false)
  const [savingPassword, setSavingPassword] = useState(false)
  const t = dictionaries[language]

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    setSaveMessage('')
    setSaveError(false)

    const supabase = createClient()
    let nextLogoPath = logoPath
    if (photo) {
      if (photo.size > 5 * 1024 * 1024 || !['image/jpeg', 'image/png', 'image/webp'].includes(photo.type)) {
        setSaveMessage(t.photoHint)
        setSaveError(true)
        setSaving(false)
        return
      }
      const extension = photo.name.split('.').pop()?.toLowerCase() || 'jpg'
      nextLogoPath = `${profile.id}/member-photo.${extension}`
      const { error: uploadError } = await supabase.storage.from('profile-assets').upload(nextLogoPath, photo, { upsert: true, contentType: photo.type })
      if (uploadError) {
        setSaveMessage(t.saveError)
        setSaveError(true)
        setSaving(false)
        return
      }
    }

    const response = await fetch('/api/account/profile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName,
        businessName: '',
        country,
        city,
        phone,
        whatsapp: '',
        email: '',
        mapLocation: '',
        language,
        logoPath: nextLogoPath,
      }),
    })
    const result = await response.json()
    setSaveError(!response.ok)
    setSaveMessage(response.ok ? t.savedSuccess : result.error || t.saveError)
    if (response.ok) {
      setLogoPath(nextLogoPath)
      localStorage.setItem('amamaza-language', language)
      document.documentElement.lang = language
    }
    setSaving(false)
  }

  async function changePassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPasswordMessage('')
    setPasswordError(false)
    if (newPassword.length < 8 || newPassword !== confirmPassword) {
      setPasswordMessage(newPassword !== confirmPassword ? t.passwordMismatch : t.passwordError)
      setPasswordError(true)
      return
    }
    setSavingPassword(true)
    const { error } = await createClient().auth.updateUser({ password: newPassword })
    setPasswordError(Boolean(error))
    setPasswordMessage(error ? t.passwordError : t.passwordUpdated)
    if (!error) {
      setNewPassword('')
      setConfirmPassword('')
    }
    setSavingPassword(false)
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <form onSubmit={saveProfile} className="grid content-start gap-4 rounded-lg border border-zinc-200 bg-white p-5 shadow-sm">
        <h2 className="text-xl font-black">{t.memberSettingsTitle}</h2>
        <p className="text-base text-zinc-600">{t.memberSettingsIntro}</p>
        <label className="grid gap-2 font-bold">{t.fullName}<input value={fullName} onChange={(event) => setFullName(event.target.value)} required className="h-12 rounded-md border border-zinc-300 px-4" /></label>
        <label className="grid gap-2 font-bold">{t.profilePhoto}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setPhoto(event.target.files?.[0] || null)} className="block w-full rounded-md border border-zinc-300 p-2 file:mr-3 file:rounded-md file:border-0 file:bg-emerald-700 file:px-4 file:py-2 file:font-bold file:text-white" /><span className="text-sm font-normal text-zinc-600">{t.photoHint}</span></label>
        <label className="grid gap-2 font-bold">{t.country}<input value={country} onChange={(event) => setCountry(event.target.value)} required className="h-12 rounded-md border border-zinc-300 px-4" /></label>
        <label className="grid gap-2 font-bold">{t.city}<input value={city} onChange={(event) => setCity(event.target.value)} className="h-12 rounded-md border border-zinc-300 px-4" /></label>
        <label className="grid gap-2 font-bold">{t.phone}<input value={phone} onChange={(event) => setPhone(event.target.value)} inputMode="tel" className="h-12 rounded-md border border-zinc-300 px-4" /></label>
        <label className="grid gap-2 font-bold">{t.language}<select value={language} onChange={(event) => setLanguage(event.target.value as Language)} className="h-12 rounded-md border border-zinc-300 px-4"><option value="en">English</option><option value="rw">Kinyarwanda</option><option value="fr">Français</option></select></label>
        {language !== suggestedLanguage && <p className="text-sm text-zinc-600">{t.suggestedLanguage}: {suggestedLanguage.toUpperCase()} <button type="button" onClick={() => setLanguage(suggestedLanguage)} className="ml-2 font-bold text-emerald-800 underline">{t.applySuggestion}</button></p>}
        {saveMessage && <p className={`font-bold ${saveError ? 'text-red-800' : 'text-emerald-800'}`} role="status">{saveMessage}</p>}
        <button disabled={saving} className="min-h-12 rounded-md bg-emerald-700 px-5 font-bold text-white disabled:opacity-60">{saving ? t.saving : t.saveChanges}</button>
      </form>

      <form onSubmit={changePassword} className="grid content-start gap-4 rounded-lg border border-zinc-200 bg-white p-5 shadow-sm"><h2 className="text-xl font-black">{t.passwordSection}</h2><label className="grid gap-2 font-bold">{t.newPassword}<input type="password" autoComplete="new-password" minLength={8} value={newPassword} onChange={(event) => setNewPassword(event.target.value)} required className="h-12 rounded-md border border-zinc-300 px-4" /></label><label className="grid gap-2 font-bold">{t.confirmPassword}<input type="password" autoComplete="new-password" minLength={8} value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required className="h-12 rounded-md border border-zinc-300 px-4" /></label>{passwordMessage && <p className={`font-bold ${passwordError ? 'text-red-800' : 'text-emerald-800'}`} role="status">{passwordMessage}</p>}<button disabled={savingPassword} className="min-h-12 rounded-md border border-emerald-700 px-5 font-bold text-emerald-800 disabled:opacity-60">{savingPassword ? t.saving : t.passwordSection}</button></form>
    </div>
  )
}
