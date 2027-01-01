import { NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'

const multipartSchema = z.object({
  title: z.string().trim().min(3).max(120),
  details: z.string().trim().min(10).max(3000),
  style: z.enum(['photos', 'videos', 'text']),
  categoryId: z.coerce.number().int().positive().nullable(),
  categoryName: z.string().trim().max(80),
  customCategory: z.string().trim().max(80),
  country: z.string().trim().min(2).max(80),
  city: z.string().trim().max(80),
  price: z.coerce.number().finite().nonnegative().nullable(),
  mapLocation: z.string().trim().max(500),
  phone: z.string().trim().max(40),
  whatsapp: z.string().trim().max(40),
  email: z.string().trim().email().or(z.literal('')).optional(),
  paymentNumber: z.string().trim().max(80),
  joinUrl: z.string().trim().max(500),
  chatEnabled: z.enum(['true', 'false']).optional(),
})

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Sign in to submit an advert.' }, { status: 401 })

  const { data: profile } = await supabase
    .from('profiles').select('role').eq('id', user.id).maybeSingle()
  const metadataRole = user.user_metadata.role
  const effectiveRole = profile?.role || metadataRole

  if (!['advertiser', 'admin'].includes(effectiveRole)) {
    return NextResponse.json({
      error: 'Advertiser access is required.',
      detail: `Account role is ${effectiveRole || 'missing'}. Start advertising from /member or run the account upgrade migration.`,
    }, { status: 403 })
  }

  if (effectiveRole !== 'admin') {
    const { data: activeSubscription, error: subscriptionError } = await supabase
      .from('advertiser_subscriptions')
      .select('id')
      .eq('advertiser_id', user.id)
      .eq('status', 'active')
      .gt('expires_at', new Date().toISOString())
      .limit(1)
      .maybeSingle()

    if (subscriptionError || !activeSubscription) {
      return NextResponse.json({ error: 'An active, admin-verified subscription is required to publish adverts.' }, { status: 403 })
    }
  }

  const form = await request.formData()
  const rawPrice = String(form.get('price') || '').trim()
  const rawCategoryId = String(form.get('categoryId') || '').trim()
  const parsed = multipartSchema.safeParse({
    title: form.get('title'),
    details: form.get('details'),
    style: form.get('style'),
    categoryId: rawCategoryId || null,
    categoryName: String(form.get('categoryName') || ''),
    customCategory: String(form.get('customCategory') || ''),
    country: form.get('country'),
    city: String(form.get('city') || ''),
    price: rawPrice || null,
    mapLocation: String(form.get('mapLocation') || ''),
    phone: String(form.get('phone') || ''),
    whatsapp: String(form.get('whatsapp') || ''),
    email: String(form.get('email') || ''),
    paymentNumber: String(form.get('paymentNumber') || ''),
    joinUrl: String(form.get('joinUrl') || ''),
    chatEnabled: String(form.get('chatEnabled') || 'true'),
  })

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid advert.' }, { status: 400 })
  }

  const value = parsed.data
  if (!value.categoryId && !value.customCategory) {
    return NextResponse.json({ error: 'A category or suggested category is required.' }, { status: 400 })
  }

  let categoryId = value.categoryId
  if (categoryId) {
    const { data: category } = await supabase
      .from('categories').select('id').eq('id', categoryId).eq('approved', true).maybeSingle()
    if (!category) categoryId = null
  }

  const suggestedCategory = value.customCategory || (!categoryId ? value.categoryName : null)
  const { data: advert, error: advertError } = await supabase
    .from('adverts')
    .insert({
      advertiser_id: user.id,
      title: value.title,
      details: value.details,
      style: value.style,
      category_id: categoryId,
      custom_category: suggestedCategory,
      country: value.country,
      city: value.city || null,
      price: value.price,
      map_location: value.mapLocation || null,
      phone: value.phone || null,
      whatsapp: value.whatsapp || null,
      email: value.email || null,
      payment_number: value.paymentNumber || null,
      join_url: value.joinUrl || null,
      status: 'approved',
      approved_at: new Date().toISOString(),
    })
    .select('id')
    .single()

  if (advertError || !advert) {
    return NextResponse.json({ error: advertError?.message || 'The advert could not be submitted.' }, { status: 500 })
  }

  if (suggestedCategory) {
    await supabase.from('category_requests').insert({
      requester_id: user.id,
      name: suggestedCategory,
      country: value.country,
    })
  }

  const files = form.getAll('files').filter((item): item is File => item instanceof File)
  for (const [index, file] of files.entries()) {
    if (!file.size) continue
    const isPhoto = file.type.startsWith('image/')
    const isVideo = file.type.startsWith('video/')
    if ((value.style === 'photos' && (!isPhoto || file.size > 5 * 1024 * 1024)) ||
        (value.style === 'videos' && (!isVideo || file.size > 25 * 1024 * 1024))) {
      return NextResponse.json({ error: 'One uploaded file exceeds the allowed type or size.' }, { status: 400 })
    }

    const extension = file.name.includes('.') ? file.name.split('.').pop()?.toLowerCase() : 'bin'
    const path = `${user.id}/${advert.id}/${index}.${extension}`
    const { error: uploadError } = await supabase.storage
      .from('advert-media')
      .upload(path, file, { contentType: file.type, upsert: false })

    if (uploadError) {
      return NextResponse.json({ error: 'Media could not be uploaded.' }, { status: 500 })
    }

    await supabase.from('advert_media').insert({
      advert_id: advert.id,
      kind: isPhoto ? 'photo' : 'video',
      storage_path: path,
      alt_text: `${value.title} ${isPhoto ? 'photo' : 'video'}`,
      sort_order: index,
    })
  }

  return NextResponse.json({ success: true, advertId: advert.id })
}
