import { NextResponse } from 'next/server'
import { z } from 'zod'
import { requireAdminApi } from '@/lib/admin/requireAdmin'

const createSchema = z.object({
  name: z.string().trim().min(2).max(80),
  nameRw: z.string().trim().max(80).optional(),
  nameFr: z.string().trim().max(80).optional(),
})

function slugify(value: string) {
  return value.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

export async function POST(request: Request) {
  const { supabase, response } = await requireAdminApi()
  if (response) return response

  const parsed = createSchema.safeParse(await request.json())
  if (!parsed.success) return NextResponse.json({ error: 'Enter a category name.' }, { status: 400 })

  const value = parsed.data
  const { data, error } = await supabase.from('categories').insert({
    name: value.name,
    slug: slugify(value.name),
    name_rw: value.nameRw || null,
    name_fr: value.nameFr || null,
    approved: true,
  }).select('id,slug,name,name_rw,name_fr,approved').single()

  if (error || !data) return NextResponse.json({ error: error?.message || 'Category could not be created.' }, { status: 500 })
  return NextResponse.json({ category: data })
}
