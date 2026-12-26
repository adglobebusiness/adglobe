import { NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient as createAdminClient } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/server'

const updateSchema = z.object({
  role: z.enum(['member', 'advertiser', 'admin']).optional(),
  suspended: z.boolean().optional(),
  delete: z.boolean().optional(),
})

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Please sign in.' }, { status: 401 })

  const { data: actor } = await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle()
  if (actor?.role !== 'admin') return NextResponse.json({ error: 'Admin access is required.' }, { status: 403 })

  const parsed = updateSchema.safeParse(await request.json())
  if (!parsed.success) return NextResponse.json({ error: 'Invalid user update.' }, { status: 400 })

  const { id } = await params
  const value = parsed.data
  if (value.delete) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
    if (!url || !serviceKey || serviceKey.includes('your-secret')) {
      return NextResponse.json({ error: 'Service role key is required to delete Auth users.' }, { status: 500 })
    }
    const admin = createAdminClient(url, serviceKey)
    const { error } = await admin.auth.admin.deleteUser(id)
    if (error) return NextResponse.json({ error: 'The user could not be deleted.' }, { status: 500 })
  } else {
    const update: { role?: 'member' | 'advertiser' | 'admin'; suspended?: boolean } = {}
    if (value.role) update.role = value.role
    if (typeof value.suspended === 'boolean') update.suspended = value.suspended
    const { error } = await supabase.from('profiles').update(update).eq('id', id)
    if (error) return NextResponse.json({ error: 'The user could not be updated.' }, { status: 500 })
  }

  return NextResponse.json({ success: true })
}
