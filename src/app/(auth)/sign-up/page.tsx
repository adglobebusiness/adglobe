'use client'

import { useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

const countries = ['Rwanda', 'Uganda', 'Kenya', 'Tanzania', 'Burundi', 'Democratic Republic of the Congo', 'Other']

export default function SignUpPage() {
  const [role, setRole] = useState<'member' | 'advertiser'>('member')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [confirmationEmail, setConfirmationEmail] = useState('')
  const [confirmationMessage, setConfirmationMessage] = useState('')

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setLoading(true)

    const form = new FormData(event.currentTarget)
    const fullName = String(form.get('fullName') || '').trim()
    const email = String(form.get('email') || '').trim()
    const password = String(form.get('password') || '')
    const country = String(form.get('country') || '')
    const city = String(form.get('city') || '').trim()

    if (fullName.length < 2 || password.length < 8 || !country) {
      setError('Enter your name, a password of at least 8 characters, and a country.')
      setLoading(false)
      return
    }

    const supabase = createClient()
    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback?next=/advertiser`,
        data: { full_name: fullName, country, city, role, language: 'en' },
      },
    })

    if (signUpError) {
      if (signUpError.message.toLowerCase().includes('rate limit')) {
        setError('Email confirmation is temporarily rate-limited. Wait about 60 seconds, do not click Continue repeatedly, then try again. For local testing, you can manually confirm the account in Supabase Authentication → Users.')
      } else {
        setError(signUpError.message)
      }
    } else if (!data.session) {
      setConfirmationEmail(email)
      setConfirmationMessage('Check your email and confirm the link before signing in.')
    } else {
      window.location.href = role === 'advertiser' ? '/advertiser' : '/member'
    }
    setLoading(false)
  }

  return (
    <main className="grid min-h-screen bg-[#f7f8f5] lg:grid-cols-2">
      <section className="hidden bg-emerald-900 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <Link href="/" className="text-2xl font-black">Amamaza</Link>
        <div>
          <p className="text-emerald-200">Worldwide advertising</p>
          <h1 className="mt-3 max-w-xl text-5xl font-black leading-tight">Choose how you want to use Amamaza.</h1>
        </div>
        <p>Ads, services, businesses and communities in one place.</p>
      </section>

      <section className="flex items-center justify-center px-5 py-10 sm:px-10">
        <div className="w-full max-w-xl">
          <Link href="/" className="mb-10 block text-2xl font-black text-emerald-800 lg:hidden">Amamaza</Link>
          <h2 className="text-3xl font-black">Create account</h2>
          <div className="mt-6 grid grid-cols-2 gap-3" role="radiogroup" aria-label="Account type">
            <button type="button" role="radio" aria-checked={role === 'member'} onClick={() => setRole('member')} className={`min-h-28 rounded-lg border p-4 text-left ${role === 'member' ? 'border-emerald-700 bg-emerald-50 ring-2 ring-emerald-700' : 'border-zinc-300 bg-white'}`}><strong>Member</strong><span className="mt-2 block text-sm text-zinc-700">Save adverts and chat with advertisers.</span></button>
            <button type="button" role="radio" aria-checked={role === 'advertiser'} onClick={() => setRole('advertiser')} className={`min-h-28 rounded-lg border p-4 text-left ${role === 'advertiser' ? 'border-emerald-700 bg-emerald-50 ring-2 ring-emerald-700' : 'border-zinc-300 bg-white'}`}><strong>Advertiser</strong><span className="mt-2 block text-sm text-zinc-700">Post adverts and manage advertising.</span></button>
          </div>

          <form onSubmit={submit} className="mt-6 grid gap-4">
            <label className="grid gap-2 font-bold">Full name<input name="fullName" autoComplete="name" required className="h-12 rounded-md border border-zinc-300 bg-white px-4 outline-none focus:ring-2 focus:ring-emerald-600" /></label>
            <label className="grid gap-2 font-bold">Email<input name="email" type="email" autoComplete="email" required className="h-12 rounded-md border border-zinc-300 bg-white px-4 outline-none focus:ring-2 focus:ring-emerald-600" /></label>
            <label className="grid gap-2 font-bold">Password<input name="password" type="password" autoComplete="new-password" minLength={8} required className="h-12 rounded-md border border-zinc-300 bg-white px-4 outline-none focus:ring-2 focus:ring-emerald-600" /></label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-2 font-bold">Country<select name="country" required className="h-12 rounded-md border border-zinc-300 bg-white px-4"><option value="">Choose country</option>{countries.map((country) => <option key={country}>{country}</option>)}</select></label>
              <label className="grid gap-2 font-bold">City<input name="city" autoComplete="address-level2" className="h-12 rounded-md border border-zinc-300 bg-white px-4 outline-none focus:ring-2 focus:ring-emerald-600" /></label>
            </div>
            {error && <p className="rounded-md border border-red-300 bg-red-50 p-3 text-red-800" role="alert">{error}</p>}
            <button disabled={loading} className="h-12 rounded-md bg-emerald-700 px-5 font-bold text-white hover:bg-emerald-800 disabled:opacity-60">{loading ? 'Creating account...' : 'Continue'}</button>
            {confirmationMessage && (
              <div className="rounded-md border border-amber-300 bg-amber-50 p-4" role="status">
                <p className="font-bold">Confirm your email</p>
                <p className="mt-1 text-sm">{confirmationMessage}</p>
                <button
                  type="button"
                  onClick={async () => {
                    const supabase = createClient()
                    const { error: resendError } = await supabase.auth.resend({ type: 'signup', email: confirmationEmail })
                    setConfirmationMessage(resendError ? resendError.message : 'A new confirmation email was sent.')
                  }}
                  className="mt-3 font-bold text-emerald-800 underline"
                >Resend confirmation email</button>
              </div>
            )}
          </form>
          <p className="mt-5 text-center">Already have an account? <Link href="/sign-in" className="font-bold text-emerald-800 underline">Sign in</Link></p>
        </div>
      </section>
    </main>
  )
}
