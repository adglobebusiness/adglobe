'use client'

import { useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

export default function SignInPage() {
  const [error, setError] = useState(() => {
    if (typeof window === 'undefined') return ''
    const params = new URLSearchParams(window.location.search)
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''))
    const code = params.get('error_code') || hashParams.get('error_code')
    const description = params.get('error_description') || hashParams.get('error_description')
    if (code === 'otp_expired' || params.has('error') || hashParams.has('error')) {
      return description?.replace(/\+/g, ' ') || 'The email confirmation link is invalid or has expired.'
    }
    return ''
  })
  const [loading, setLoading] = useState(false)
  const [confirmationEmail, setConfirmationEmail] = useState('')

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setLoading(true)
    const form = new FormData(event.currentTarget)
    const email = String(form.get('email') || '')
    setConfirmationEmail(email)
    const supabase = createClient()
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password: String(form.get('password') || ''),
    })

    if (signInError) {
      setError(signInError.message)
      setLoading(false)
      return
    }

    const { data: { user } } = await supabase.auth.getUser()
    let role = user?.user_metadata.role
    if (user) {
      const { data: profile } = await supabase.from('profiles').select('role,suspended').eq('id', user.id).maybeSingle()
      if (profile?.suspended) {
        await supabase.auth.signOut()
        setError('Your account is suspended. Contact an administrator.')
        setLoading(false)
        return
      }
      if (profile?.role) role = profile.role
    }
    window.location.href = role === 'admin' ? '/admin' : role === 'advertiser' ? '/advertiser' : '/member'
  }

  return (
    <main className="grid min-h-screen bg-[#f7f8f5] lg:grid-cols-2">
      <section className="hidden bg-emerald-900 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <Link href="/" className="text-2xl font-black">Amamaza</Link>
        <h1 className="max-w-xl text-5xl font-black leading-tight">Welcome back.</h1>
        <p>Ads, services, businesses and communities in one place.</p>
      </section>
      <section className="flex items-center justify-center px-5 py-10 sm:px-10">
        <div className="w-full max-w-md">
          <Link href="/" className="mb-10 block text-2xl font-black text-emerald-800 lg:hidden">Amamaza</Link>
          <h2 className="text-3xl font-black">Sign in</h2>
          <form onSubmit={submit} className="mt-6 grid gap-4">
            <label className="grid gap-2 font-bold">Email<input name="email" type="email" autoComplete="email" required onChange={(event) => setConfirmationEmail(event.target.value)} className="h-12 rounded-md border border-zinc-300 bg-white px-4 outline-none focus:ring-2 focus:ring-emerald-600" /></label>
            <label className="grid gap-2 font-bold">Password<input name="password" type="password" autoComplete="current-password" required className="h-12 rounded-md border border-zinc-300 bg-white px-4 outline-none focus:ring-2 focus:ring-emerald-600" /></label>
            {error && (
              <div className="rounded-md border border-red-300 bg-red-50 p-3 text-red-800" role="alert">
                <p>{error}</p>
                {confirmationEmail && (
                  <button
                    type="button"
                    onClick={async () => {
                      const supabase = createClient()
                      const { error: resendError } = await supabase.auth.resend({ type: 'signup', email: confirmationEmail })
                      setError(resendError ? resendError.message : 'A new confirmation email was sent.')
                    }}
                    className="mt-2 font-bold underline"
                  >Resend confirmation email</button>
                )}
              </div>
            )}
            <button disabled={loading} className="h-12 rounded-md bg-emerald-700 px-5 font-bold text-white hover:bg-emerald-800 disabled:opacity-60">{loading ? 'Signing in...' : 'Sign in'}</button>
          </form>
          <p className="mt-5 text-center">New to Amamaza? <Link href="/sign-up" className="font-bold text-emerald-800 underline">Create account</Link></p>
        </div>
      </section>
    </main>
  )
}
