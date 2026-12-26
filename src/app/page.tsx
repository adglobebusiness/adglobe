import Link from 'next/link'
import LanguageSwitcher from '@/components/LanguageSwitcher'

const categories = ['Shopping', 'Electronics', 'Property', 'Vehicles', 'Jobs', 'Services']

export default function Home() {
  return (
    <div className="min-h-screen bg-[#f7f8f5] text-zinc-950">
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 sm:px-8">
          <Link href="/" className="text-2xl font-black tracking-tight text-emerald-800" aria-label="Amamaza home">Amamaza</Link>
          <nav className="flex items-center gap-3" aria-label="Account navigation">
            <LanguageSwitcher />
            <Link href="/sign-in" className="hidden h-11 items-center rounded-md px-4 font-bold sm:flex">Sign in</Link>
            <Link href="/sign-up" className="flex h-11 items-center rounded-md bg-emerald-700 px-5 font-bold text-white hover:bg-emerald-800">Create account</Link>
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
