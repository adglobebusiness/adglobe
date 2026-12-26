import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Please sign in first.' }, { status: 401 })
  }

  const { error: profileError } = await supabase
    .from('profiles')
    .update({ role: 'advertiser', updated_at: new Date().toISOString() })
    .eq('id', user.id)

  if (profileError) {
    return NextResponse.json({ error: 'Your account could not be upgraded.' }, { status: 500 })
  }

  const { error: metadataError } = await supabase.auth.updateUser({
    data: { role: 'advertiser' },
  })

  if (metadataError) {
    return NextResponse.json({ error: 'The advertiser role could not be saved.' }, { status: 500 })
  }

  const origin = new URL(request.url).origin
  return NextResponse.redirect(new URL('/advertiser', origin))
}
