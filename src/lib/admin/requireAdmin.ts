import { redirect } from 'next/navigation'
import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function requireAdminPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/sign-in')

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name,role,suspended')
    .eq('id', user.id)
    .maybeSingle()

  if (!profile || profile.role !== 'admin' || profile.suspended) redirect('/member')
  return { supabase, user, profile }
}

export async function requireAdminApi() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { supabase, user: null, profile: null, response: NextResponse.json({ error: 'Sign in first.' }, { status: 401 }) }
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role,suspended')
    .eq('id', user.id)
    .maybeSingle()

  if (!profile || profile.role !== 'admin' || profile.suspended) {
    return { supabase, user, profile, response: NextResponse.json({ error: 'Admin access is required.' }, { status: 403 }) }
  }

  return { supabase, user, profile, response: null }
}
