'use client'

import { useState } from 'react'

type Settings = {
  site_name: string
  support_email: string | null
  monthly_subscription_price: number
  currency: string
  default_language: 'en' | 'rw' | 'fr'
  enabled_languages: ('en' | 'rw' | 'fr')[]
}

const languages = [
  { code: 'en' as const, label: 'English' },
  { code: 'rw' as const, label: 'Kinyarwanda' },
  { code: 'fr' as const, label: 'French' },
]

export default function AdminSettingsForm({ settings }: { settings: Settings }) {
  const [siteName, setSiteName] = useState(settings.site_name)
  const [supportEmail, setSupportEmail] = useState(settings.support_email || '')
  const [price, setPrice] = useState(String(settings.monthly_subscription_price))
  const [defaultLanguage, setDefaultLanguage] = useState(settings.default_language)
  const [enabledLanguages, setEnabledLanguages] = useState(settings.enabled_languages)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  function toggleLanguage(language: 'en' | 'rw' | 'fr') {
    setEnabledLanguages((current) => current.includes(language) ? current.filter((item) => item !== language) : [...current, language])
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setMessage('')
    const response = await fetch('/api/admin/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        siteName,
        supportEmail,
        monthlySubscriptionPrice: Number(price),
        currency: 'RWF',
        defaultLanguage,
        enabledLanguages,
      }),
    })
    const result = await response.json()
    setMessage(response.ok ? 'Settings saved.' : result.error || 'Settings could not be saved.')
    setLoading(false)
  }

  return (
    <form onSubmit={submit} className="grid gap-6">
      <section className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm"><h2 className="text-xl font-black">Site details</h2><div className="mt-5 grid gap-4 sm:grid-cols-2"><label className="grid gap-2 font-bold">Site name<input value={siteName} onChange={(event) => setSiteName(event.target.value)} maxLength={80} required className="h-12 rounded-md border border-zinc-300 px-4" /></label><label className="grid gap-2 font-bold">Support email<input type="email" value={supportEmail} onChange={(event) => setSupportEmail(event.target.value)} className="h-12 rounded-md border border-zinc-300 px-4" /></label></div></section>

      <section className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm"><h2 className="text-xl font-black">Subscription pricing</h2><p className="mt-1 text-zinc-600">Price is used for new advertiser subscription submissions.</p><label className="mt-5 grid max-w-sm gap-2 font-bold">Monthly price (RWF)<input type="number" min="0" max="100000000" step="1" value={price} onChange={(event) => setPrice(event.target.value)} required className="h-12 rounded-md border border-zinc-300 px-4" /></label></section>

      <section className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm"><h2 className="text-xl font-black">Languages</h2><fieldset className="mt-4 grid gap-3 sm:grid-cols-3"><legend className="sr-only">Enabled languages</legend>{languages.map((language) => <label key={language.code} className="flex min-h-12 items-center gap-3 rounded-md border border-zinc-300 px-4 font-bold"><input type="checkbox" checked={enabledLanguages.includes(language.code)} onChange={() => toggleLanguage(language.code)} className="h-5 w-5" />{language.label}</label>)}</fieldset><label className="mt-5 grid max-w-sm gap-2 font-bold">Default language<select value={defaultLanguage} onChange={(event) => setDefaultLanguage(event.target.value as 'en' | 'rw' | 'fr')} className="h-12 rounded-md border border-zinc-300 px-4">{languages.filter((language) => enabledLanguages.includes(language.code)).map((language) => <option key={language.code} value={language.code}>{language.label}</option>)}</select></label></section>

      {message && <p className="rounded-md border border-zinc-300 bg-white p-3 font-bold" role="status">{message}</p>}
      <button disabled={loading} className="min-h-12 self-start rounded-md bg-emerald-700 px-5 font-bold text-white disabled:opacity-60">{loading ? 'Saving...' : 'Save settings'}</button>
    </form>
  )
}
