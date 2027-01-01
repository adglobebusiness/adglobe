import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function PATCH(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Sign in first.' }, { status: 401 })

  const body = await request.json().catch(() => ({})) as { id?: string; all?: boolean }
  let query = supabase.from('member_notifications').update({ read_at: new Date().toISOString() }).eq('member_id', user.id).is('read_at', null)
  if (body.id) query = query.eq('id', body.id)
  const { error } = await query
  if (error) return NextResponse.json({ error: 'Notifications could not be updated.' }, { status: 500 })
  return NextResponse.json({ success: true })
}
