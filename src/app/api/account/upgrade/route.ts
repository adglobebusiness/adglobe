import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Please sign in first.' }, { status: 401 })
  }

  const { data: upgradedRole, error: profileError } = await supabase.rpc('upgrade_member_to_advertiser')

  if (profileError) {
    return NextResponse.json({
      error: 'Your account could not be upgraded.',
      detail: profileError.message,
    }, { status: 500 })
  }

  const { error: metadataError } = await supabase.auth.updateUser({
    data: { role: 'advertiser' },
  })

  if (metadataError) {
    return NextResponse.json({ error: 'The advertiser role could not be saved.' }, { status: 500 })
  }

  const origin = new URL(request.url).origin
  const destination = upgradedRole === 'advertiser' ? '/advertiser' : '/member'
  return NextResponse.redirect(new URL(destination, origin))
}
