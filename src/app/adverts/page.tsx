import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import SaveAdvertButton from '@/components/SaveAdvertButton'

export const instant = false

type SearchParams = {
  search?: string
  category?: string
  country?: string
  city?: string
  minPrice?: string
  maxPrice?: string
}

export default async function AdvertsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const params = await searchParams
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const { data: profile } = user ? await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle() : { data: null }
  const { data: savedRows } = user && profile?.role === 'member'
    ? await supabase.from('member_saved_adverts').select('advert_id').eq('member_id', user.id)
    : { data: [] }
  const savedIds = new Set((savedRows || []).map((item) => item.advert_id))
  const { data: categories } = await supabase
    .from('categories')
    .select('id,slug,name')
    .eq('approved', true)
    .order('name')

  const selectedCategory = categories?.find((category) =>
    category.name === params.category || category.slug === params.category
  )

  let query = supabase
    .from('adverts')
    .select('id,title,details,price,currency,country,city,status,expires_at,category_id,advert_media(id,kind,storage_path,alt_text,sort_order)')
    .eq('status', 'approved')
    .eq('is_sold', false)
    .order('created_at', { ascending: false })

  if (params.search) {
    query = query.or(`title.ilike.%${params.search}%,details.ilike.%${params.search}%`)
  }
  if (params.country) query = query.ilike('country', `%${params.country}%`)
  if (params.city) query = query.ilike('city', `%${params.city}%`)
  if (selectedCategory) query = query.eq('category_id', selectedCategory.id)
  const minPrice = Number(params.minPrice)
  const maxPrice = Number(params.maxPrice)
  if (params.minPrice && Number.isFinite(minPrice) && minPrice >= 0) query = query.gte('price', minPrice)
  if (params.maxPrice && Number.isFinite(maxPrice) && maxPrice >= 0) query = query.lte('price', maxPrice)

  const { data: adverts, error } = await query
  const filteredAdverts = adverts

  return (
    <main className="min-h-screen bg-[#f7f8f5] text-zinc-950">
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 sm:px-8">
          <Link href="/" className="text-2xl font-black text-emerald-800">Amamaza</Link>
          <Link href="/advertiser/adverts/new" className="h-11 rounded-md bg-emerald-700 px-5 py-3 font-bold text-white">Post advert</Link>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
        <form action="/adverts" method="get" className="grid gap-3 rounded-lg border border-zinc-200 bg-white p-4 md:grid-cols-2 xl:grid-cols-[minmax(220px,1fr)_200px_150px_150px_140px_140px_120px]">
          <label className="sr-only" htmlFor="search">Search adverts</label>
          <input id="search" name="search" defaultValue={params.search} className="h-12 rounded-md border border-zinc-300 px-4" placeholder="Search adverts" />
          <label className="sr-only" htmlFor="category">Category</label>
          <select id="category" name="category" defaultValue={params.category || ''} className="h-12 rounded-md border border-zinc-300 px-3">
            <option value="">All categories</option>
            {categories?.map((category) => <option key={category.id} value={category.slug}>{category.name}</option>)}
          </select>
          <label className="sr-only" htmlFor="country">Country</label>
          <input id="country" name="country" defaultValue={params.country} className="h-12 rounded-md border border-zinc-300 px-3" placeholder="Country" />
          <label className="sr-only" htmlFor="city">City</label>
          <input id="city" name="city" defaultValue={params.city} className="h-12 rounded-md border border-zinc-300 px-3" placeholder="City" />
          <label className="sr-only" htmlFor="minPrice">Minimum price</label>
          <input id="minPrice" name="minPrice" type="number" min="0" step="any" defaultValue={params.minPrice} className="h-12 rounded-md border border-zinc-300 px-3" placeholder="Min price" />
          <label className="sr-only" htmlFor="maxPrice">Maximum price</label>
          <input id="maxPrice" name="maxPrice" type="number" min="0" step="any" defaultValue={params.maxPrice} className="h-12 rounded-md border border-zinc-300 px-3" placeholder="Max price" />
          <button className="h-12 rounded-md bg-emerald-700 px-5 font-bold text-white">Search</button>
        </form>

        {error && <p className="mt-6 rounded-md border border-red-300 bg-red-50 p-4 text-red-800" role="alert">Adverts could not be loaded. Check the Supabase setup.</p>}

        <section className="mt-8" aria-labelledby="results-heading">
          <h1 id="results-heading" className="text-3xl font-black">Browse adverts</h1>
          <p className="mt-2 text-zinc-600">{filteredAdverts?.length || 0} approved results</p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredAdverts?.map((advert) => (
              <article key={advert.id} className="rounded-lg border border-zinc-200 bg-white p-5">
                {advert.advert_media?.[0]?.kind === 'photo' ? <img src={supabase.storage.from('advert-media').getPublicUrl(advert.advert_media[0].storage_path).data.publicUrl} alt={advert.advert_media[0].alt_text || advert.title} className="mb-4 h-36 w-full rounded-md object-cover" /> : advert.advert_media?.[0]?.kind === 'video' ? <video src={supabase.storage.from('advert-media').getPublicUrl(advert.advert_media[0].storage_path).data.publicUrl} controls className="mb-4 h-36 w-full rounded-md bg-black object-cover" /> : <div className="mb-4 flex min-h-36 items-center justify-center rounded-md bg-emerald-50 text-emerald-800">Text advert</div>}
                <h2 className="text-xl font-black">{advert.title}</h2>
                <p className="mt-2 line-clamp-3 text-zinc-700">{advert.details}</p>
                <p className="mt-4 font-bold">{advert.price ? `${advert.price} ${advert.currency}` : 'Price on request'}</p>
                <p className="mt-1 text-sm text-zinc-600">{advert.city ? `${advert.city}, ` : ''}{advert.country}</p>
                <div className="mt-5 flex flex-wrap gap-2">
                  <Link href={`/adverts/${advert.id}`} className="flex min-h-11 items-center rounded-md border border-emerald-700 px-4 font-bold text-emerald-800">View advert</Link>
                  {profile?.role === 'member' && <SaveAdvertButton advertId={advert.id} initialSaved={savedIds.has(advert.id)} />}
                </div>
              </article>
            ))}
          </div>

          {filteredAdverts?.length === 0 && (
            <div className="mt-6 rounded-lg border border-dashed border-zinc-300 bg-white p-8 text-center">
              <h2 className="text-xl font-black">No adverts found</h2>
              <p className="mt-2 text-zinc-600">Try another category, country or search term.</p>
            </div>
          )}
        </section>
      </div>
    </main>
  )
}
