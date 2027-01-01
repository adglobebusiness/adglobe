import Link from 'next/link'

export type MemberAdvert = {
  id: string
  title: string
  details: string
  price: number | null
  currency: string
  country: string
  city: string | null
  mediaUrl: string | null
}

export default function MemberAdvertCard({ advert }: { advert: MemberAdvert }) {
  return (
    <article className="overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-sm">
      {advert.mediaUrl ? <img src={advert.mediaUrl} alt="" className="h-48 w-full object-cover" /> : <div className="flex h-48 items-center justify-center bg-emerald-50 text-emerald-900">Amamaza advert</div>}
      <div className="p-4">
        <h3 className="line-clamp-2 text-lg font-black">{advert.title}</h3>
        <p className="mt-2 line-clamp-2 text-base text-zinc-700">{advert.details}</p>
        <p className="mt-4 text-lg font-black">{advert.price ? `${advert.price.toLocaleString()} ${advert.currency}` : 'Price on request'}</p>
        <p className="mt-1 text-sm text-zinc-600">{advert.city ? `${advert.city}, ` : ''}{advert.country}</p>
        <Link href={`/adverts/${advert.id}`} className="mt-4 flex min-h-12 items-center justify-center rounded-md border border-emerald-700 px-4 font-bold text-emerald-800">View advert</Link>
      </div>
    </article>
  )
}
