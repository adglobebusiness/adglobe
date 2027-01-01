import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(_request: Request, { params }: { params: Promise<{ advertId: string }> }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Sign in to save adverts.' }, { status: 401 })

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle()
  if (profile?.role !== 'member') return NextResponse.json({ error: 'Member access is required.' }, { status: 403 })

  const { advertId } = await params
  const { data: advert } = await supabase.from('adverts').select('id').eq('id', advertId).eq('status', 'approved').eq('is_sold', false).eq('is_hidden', false).maybeSingle()
  if (!advert) return NextResponse.json({ error: 'This advert is not available to save.' }, { status: 404 })

  const { error } = await supabase.from('member_saved_adverts').upsert({ member_id: user.id, advert_id: advert.id }, { onConflict: 'member_id,advert_id', ignoreDuplicates: true })
  if (error) return NextResponse.json({ error: 'Advert could not be saved.' }, { status: 500 })
  return NextResponse.json({ success: true, saved: true })
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ advertId: string }> }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Sign in first.' }, { status: 401 })

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle()
  if (profile?.role !== 'member') return NextResponse.json({ error: 'Member access is required.' }, { status: 403 })

  const { advertId } = await params
  const { error } = await supabase.from('member_saved_adverts').delete().eq('member_id', user.id).eq('advert_id', advertId)
  if (error) return NextResponse.json({ error: 'Saved advert could not be removed.' }, { status: 500 })
  return NextResponse.json({ success: true, saved: false })
}
