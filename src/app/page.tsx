import Link from 'next/link'
import LanguageSwitcher from '@/components/LanguageSwitcher'
import { createClient } from '@/lib/supabase/server'

export const instant = false

const categories = ['Shopping', 'Electronics', 'Property', 'Vehicles', 'Jobs', 'Services']

export default async function Home() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  let role = user?.user_metadata.role
  if (user) {
    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle()
    if (profile?.role) role = profile.role
  }
  const { data: latestAdverts } = await supabase
    .from('adverts')
    .select('id,title,details,price,currency,country,city,status,advert_media(id,kind,storage_path,alt_text,sort_order)')
    .eq('status', 'approved')
    .eq('is_sold', false)
    .order('created_at', { ascending: false })
    .limit(6)
  return (
    <div className="min-h-screen bg-[#f7f8f5] text-zinc-950">
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 sm:px-8">
          <Link href="/" className="text-2xl font-black tracking-tight text-emerald-800" aria-label="Amamaza home">Amamaza</Link>
          <nav className="flex items-center gap-3" aria-label="Account navigation">
            <LanguageSwitcher />
            {user ? (
              <><Link href={role === 'advertiser' || role === 'admin' ? '/advertiser' : '/member'} className="h-11 rounded-md border border-emerald-700 px-4 py-3 font-bold text-emerald-800">Dashboard</Link><form action="/api/auth/signout" method="post"><button type="submit" className="hidden h-11 rounded-md px-3 font-bold sm:block">Log out</button></form></>
            ) : (
              <><Link href="/sign-in" className="hidden h-11 items-center rounded-md px-4 font-bold sm:flex">Sign in</Link><Link href="/sign-up" className="flex h-11 items-center rounded-md bg-emerald-700 px-5 font-bold text-white hover:bg-emerald-800">Create account</Link></>
            )}
          </nav>
        </div>
      </header>

      <main>
        <section className="border-b border-emerald-900/10 bg-emerald-50 px-5 py-14 sm:px-8 sm:py-20">
          <div className="mx-auto max-w-7xl">
            <p className="mb-3 font-bold text-emerald-800">Worldwide advertising</p>
            <h1 className="max-w-3xl text-4xl font-black leading-tight sm:text-6xl">Discover adverts. Connect directly.</h1>
            <form action="/adverts" method="get" className="mt-8 grid max-w-5xl gap-3 rounded-lg border border-zinc-200 bg-white p-3 shadow-sm md:grid-cols-[1fr_180px_180px_120px]" role="search">
              <label className="sr-only" htmlFor="search">Search adverts</label>
              <input id="search" name="search" className="h-12 rounded-md border border-zinc-300 px-4 text-lg outline-none focus:ring-2 focus:ring-emerald-600" placeholder="Search products, services, businesses and more" />
              <label className="sr-only" htmlFor="country">Country</label>
              <select id="country" name="country" className="h-12 rounded-md border border-zinc-300 px-3"><option value="">Country</option><option>Rwanda</option><option>Uganda</option><option>Kenya</option></select>
              <label className="sr-only" htmlFor="city">City</label>
              <input id="city" name="city" className="h-12 rounded-md border border-zinc-300 px-3" placeholder="City" />
              <button type="submit" className="h-12 rounded-md bg-emerald-700 px-5 font-bold text-white hover:bg-emerald-800">Search</button>
            </form>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
          <div className="mb-6"><p className="text-sm font-bold text-emerald-700">Latest</p><h2 className="mt-1 text-3xl font-black">Public adverts</h2></div>
          {latestAdverts?.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{latestAdverts.map((advert) => <article key={advert.id} className="rounded-lg border border-zinc-200 bg-white p-5">{advert.advert_media?.[0]?.kind === 'photo' ? <img src={supabase.storage.from('advert-media').getPublicUrl(advert.advert_media[0].storage_path).data.publicUrl} alt={advert.advert_media[0].alt_text || advert.title} className="mb-4 h-44 w-full rounded-md object-cover" /> : advert.advert_media?.[0]?.kind === 'video' ? <video src={supabase.storage.from('advert-media').getPublicUrl(advert.advert_media[0].storage_path).data.publicUrl} controls className="mb-4 h-44 w-full rounded-md bg-black object-cover" /> : null}<h3 className="text-xl font-black">{advert.title}</h3><p className="mt-2 line-clamp-3 text-zinc-700">{advert.details}</p><p className="mt-4 font-bold">{advert.price ? `${advert.price} ${advert.currency}` : 'Price on request'}</p><p className="mt-1 text-sm text-zinc-600">{advert.city ? `${advert.city}, ` : ''}{advert.country}</p><Link href={`/adverts/${advert.id}`} className="mt-5 inline-flex h-11 items-center rounded-md border border-emerald-700 px-4 font-bold text-emerald-800">View advert</Link></article>)}</div> : <div className="rounded-lg border border-dashed border-zinc-300 bg-white p-8 text-center"><p className="font-bold">No public adverts yet</p><p className="mt-2 text-zinc-600">Advertisers can publish adverts directly to this page.</p></div>}
        </section>

        <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
          <div className="mb-6 flex items-end justify-between">
            <div>
              <p className="text-sm font-bold text-emerald-700">Explore</p>
              <h2 className="mt-1 text-3xl font-black">Popular categories</h2>
            </div>
            <Link href="/adverts" className="font-bold underline decoration-2 underline-offset-4">Browse adverts</Link>
          </div>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
            {categories.map((category) => (
              <Link key={category} href={`/adverts?category=${encodeURIComponent(category)}`} className="flex min-h-28 items-end rounded-lg border border-zinc-200 bg-white p-4 text-lg font-bold shadow-sm hover:border-emerald-700">
                {category}
              </Link>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}
