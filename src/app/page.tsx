import Link from 'next/link'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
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
    <div className="amamaza-home">
      <header className="home-header">
        <div className="home-container home-header-inner">
          <Link href="/" className="home-brand" aria-label="Amamaza home">
            <span>Amamaza</span>
          </Link>
          <nav className="home-nav" aria-label="Main navigation">
            <Link href="/" aria-current="page">Home</Link>
            <Link href="/adverts">Browse adverts</Link>
            <Link href="#categories">Popular categories</Link>
          </nav>
          <div className="home-account-tools">
            <LanguageSwitcher />
            {user ? (
              <>
                <Link href={role === 'advertiser' || role === 'admin' ? '/advertiser' : '/member'} className="home-button home-button-outline">Dashboard</Link>
                <form action="/api/auth/signout" method="post">
                  <button type="submit" className="home-text-button">Log out</button>
                </form>
              </>
            ) : (
              <>
                <Link href="/sign-in" className="home-text-button">Sign in</Link>
                <Link href="/sign-up" className="home-button home-button-primary">Create account</Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main>
        <section className="home-hero">
          <div className="home-container home-hero-layout">
            <div className="home-hero-copy">
              <p className="home-eyebrow"><span aria-hidden="true" />Worldwide advertising</p>
              <h1><span>Discover adverts.</span><br /><span className="home-highlight">Connect directly.</span></h1>
              <form action="/adverts" method="get" className="home-search" role="search">
                <label className="sr-only" htmlFor="search">Search adverts</label>
                <input id="search" name="search" placeholder="Search products, services, businesses and more" />
                <label className="sr-only" htmlFor="country">Country</label>
                <select id="country" name="country">
                  <option value="">Country</option>
                  <option>Rwanda</option>
                  <option>Uganda</option>
                  <option>Kenya</option>
                </select>
                <label className="sr-only" htmlFor="city">City</label>
                <input id="city" name="city" placeholder="City" />
                <button type="submit" className="home-button home-button-primary home-search-button">
                  Search <ArrowRight aria-hidden="true" size={18} />
                </button>
              </form>
            </div>

            <aside className="home-category-panel" id="categories" aria-labelledby="categories-heading">
              <div className="home-panel-glow" aria-hidden="true" />
              <div className="home-panel-heading">
                <div>
                  <p className="home-panel-kicker">Explore</p>
                  <h2 id="categories-heading">Popular categories</h2>
                </div>
                <span className="home-panel-mark" aria-hidden="true"><ArrowUpRight size={22} /></span>
              </div>
              <div className="home-category-list">
                {categories.map((category) => (
                  <Link key={category} href={`/adverts?category=${encodeURIComponent(category)}`} className="home-category-link">
                    <span>{category}</span>
                    <ArrowUpRight aria-hidden="true" size={18} />
                  </Link>
                ))}
              </div>
              <Link href="/adverts" className="home-panel-cta">
                Browse adverts <ArrowRight aria-hidden="true" size={18} />
              </Link>
            </aside>
          </div>
        </section>

        <section className="home-listings home-container" aria-labelledby="latest-heading">
          <div className="home-section-heading">
            <div>
              <p className="home-section-kicker">Latest</p>
              <h2 id="latest-heading">Public adverts</h2>
            </div>
            <Link href="/adverts" className="home-view-all">
              Browse adverts <ArrowRight aria-hidden="true" size={18} />
            </Link>
          </div>
          {latestAdverts?.length ? (
            <div className="home-advert-grid">
              {latestAdverts.map((advert) => (
                <article key={advert.id} className="home-advert-card">
                  {advert.advert_media?.[0]?.kind === 'photo' ? (
                    <img
                      src={supabase.storage.from('advert-media').getPublicUrl(advert.advert_media[0].storage_path).data.publicUrl}
                      alt={advert.advert_media[0].alt_text || advert.title}
                      className="home-advert-media"
                    />
                  ) : advert.advert_media?.[0]?.kind === 'video' ? (
                    <video
                      src={supabase.storage.from('advert-media').getPublicUrl(advert.advert_media[0].storage_path).data.publicUrl}
                      controls
                      className="home-advert-media"
                    />
                  ) : null}
                  <div className="home-advert-content">
                    <h3>{advert.title}</h3>
                    <p className="home-advert-details">{advert.details}</p>
                    <p className="home-advert-price">{advert.price ? `${advert.price} ${advert.currency}` : 'Price on request'}</p>
                    <p className="home-advert-location">{advert.city ? `${advert.city}, ` : ''}{advert.country}</p>
                    <Link href={`/adverts/${advert.id}`} className="home-button home-button-outline">
                      View advert <ArrowUpRight aria-hidden="true" size={18} />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="home-empty-state">
              <p className="home-empty-mark" aria-hidden="true"><ArrowRight size={24} /></p>
              <p className="home-empty-title">No public adverts yet</p>
              <p>Advertisers can publish adverts directly to this page.</p>
            </div>
          )}
        </section>
      </main>

      <footer className="home-footer">
        <div className="home-container home-footer-inner">
          <Link href="/" className="home-brand" aria-label="Amamaza home">
            <span>Amamaza</span>
          </Link>
          <p>Worldwide advertising</p>
          <nav aria-label="Footer navigation">
            <Link href="/adverts">Browse adverts</Link>
            <Link href="/support">Support</Link>
            {!user && <Link href="/sign-up">Create account</Link>}
          </nav>
        </div>
      </footer>
    </div>
  )
}
