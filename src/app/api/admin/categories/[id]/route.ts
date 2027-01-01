import { NextResponse } from 'next/server'
import { z } from 'zod'
import { requireAdminApi } from '@/lib/admin/requireAdmin'

const categorySchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  nameRw: z.string().trim().max(80).nullable().optional(),
  nameFr: z.string().trim().max(80).nullable().optional(),
  approved: z.boolean().optional(),
}).refine((value) => Object.keys(value).length > 0)

function slugify(value: string) {
  return value.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { supabase, response } = await requireAdminApi()
  if (response) return response

  const parsed = categorySchema.safeParse(await request.json())
  if (!parsed.success) return NextResponse.json({ error: 'Invalid category update.' }, { status: 400 })

  const { id: rawId } = await params
  const id = Number(rawId)
  if (!Number.isInteger(id) || id < 1) return NextResponse.json({ error: 'Invalid category id.' }, { status: 400 })

  const value = parsed.data
  const update = {
    ...('name' in value ? { name: value.name, slug: value.name ? slugify(value.name) : undefined } : {}),
    ...('nameRw' in value ? { name_rw: value.nameRw } : {}),
    ...('nameFr' in value ? { name_fr: value.nameFr } : {}),
    ...('approved' in value ? { approved: value.approved } : {}),
  }
  const { error } = await supabase.from('categories').update(update).eq('id', id)
  if (error) return NextResponse.json({ error: 'Category could not be updated.' }, { status: 500 })
  return NextResponse.json({ success: true })
}
