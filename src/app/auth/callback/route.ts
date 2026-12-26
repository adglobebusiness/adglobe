import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url)
  const code = requestUrl.searchParams.get('code')
  const next = requestUrl.searchParams.get('next') || '/member'

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)

    if (!error) {
      return NextResponse.redirect(new URL(next, requestUrl.origin))
    }
  }

  const signInUrl = new URL('/sign-in', requestUrl.origin)
  signInUrl.searchParams.set('error', 'access_denied')
  signInUrl.searchParams.set('error_code', 'otp_expired')
  signInUrl.searchParams.set('error_description', 'Email confirmation link is invalid or has expired')
  return NextResponse.redirect(signInUrl)
}
