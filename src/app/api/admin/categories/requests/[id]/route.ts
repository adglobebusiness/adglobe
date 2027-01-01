import { NextResponse } from 'next/server'
import { z } from 'zod'
import { requireAdminApi } from '@/lib/admin/requireAdmin'

const requestSchema = z.object({
  action: z.enum(['approve', 'merge', 'reject']),
  categoryId: z.number().int().positive().optional(),
}).refine((value) => value.action !== 'merge' || Boolean(value.categoryId), {
  message: 'Choose a category to merge into.',
})

function slugify(value: string) {
  return value.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { supabase, response } = await requireAdminApi()
  if (response) return response

  const parsed = requestSchema.safeParse(await request.json())
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid category action.' }, { status: 400 })

  const { id } = await params
  const { data: categoryRequest } = await supabase
    .from('category_requests')
    .select('id,name,status')
    .eq('id', id)
    .maybeSingle()

  if (!categoryRequest || categoryRequest.status !== 'pending') {
    return NextResponse.json({ error: 'Pending category request not found.' }, { status: 404 })
  }

  const value = parsed.data
  let targetCategoryId = value.categoryId

  if (value.action === 'approve') {
    const { data: category, error } = await supabase.from('categories').insert({
      name: categoryRequest.name,
      slug: slugify(categoryRequest.name),
      approved: true,
    }).select('id').single()
    if (error || !category) return NextResponse.json({ error: error?.message || 'Category could not be created.' }, { status: 500 })
    targetCategoryId = category.id
  }

  if (value.action === 'merge') {
    const { data: target, error } = await supabase.from('categories').select('id').eq('id', value.categoryId).eq('approved', true).maybeSingle()
    if (error || !target) return NextResponse.json({ error: 'Choose an existing approved category.' }, { status: 400 })
    targetCategoryId = target.id
  }

  if (targetCategoryId) {
    const { error: advertsError } = await supabase.from('adverts')
      .update({ category_id: targetCategoryId, custom_category: null })
      .ilike('custom_category', categoryRequest.name)
    if (advertsError) return NextResponse.json({ error: 'Category was created but matching adverts could not be reassigned.' }, { status: 500 })
  }

  const { error: requestError } = await supabase.from('category_requests')
    .update({ status: value.action === 'reject' ? 'rejected' : 'approved' })
    .eq('id', id)

  if (requestError) return NextResponse.json({ error: 'Request status could not be updated.' }, { status: 500 })
  return NextResponse.json({ success: true })
}
