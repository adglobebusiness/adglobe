'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

type Category = { id: number; name: string }

export default function AdvertCreateForm({ categories }: { categories: Category[] }) {
  const router = useRouter()
  const [title, setTitle] = useState('Your advert title')
  const [details, setDetails] = useState('Describe what you are advertising.')
  const [price, setPrice] = useState('')
  const [country, setCountry] = useState('Rwanda')
  const [city, setCity] = useState('')
  const [style, setStyle] = useState<'photos' | 'videos' | 'text'>('photos')
  const [categoryId, setCategoryId] = useState(categories[0]?.id?.toString() || '')
  const [customCategory, setCustomCategory] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [files, setFiles] = useState<File[]>([])
  const [previews, setPreviews] = useState<string[]>([])

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setLoading(true)

    const formData = new FormData()
    formData.set('title', title)
    formData.set('details', details)
    formData.set('style', style)
    formData.set('categoryId', categoryId === 'custom' ? '' : categoryId)
    formData.set('categoryName', categoryId === 'custom' ? '' : categories.find((category) => category.id.toString() === categoryId)?.name || '')
    formData.set('customCategory', categoryId === 'custom' ? customCategory : '')
    formData.set('country', country)
    formData.set('city', city)
    formData.set('price', price)
    files.forEach((file) => formData.append('files', file))

    const response = await fetch('/api/adverts', {
      method: 'POST',
      body: formData,
    })

    const result = await response.json()
    if (!response.ok) setError(result.error || 'The advert could not be submitted.')
    else router.push('/advertiser')
    setLoading(false)
  }

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <form className="grid gap-4 rounded-lg border border-zinc-200 bg-white p-5" onSubmit={submit}>
        <fieldset>
          <legend className="mb-2 font-bold">Advert style</legend>
          <div className="grid grid-cols-3 gap-2">
            {(['photos', 'videos', 'text'] as const).map((option) => (
              <button key={option} type="button" onClick={() => setStyle(option)} aria-pressed={style === option} className={`h-12 rounded-md border capitalize ${style === option ? 'border-emerald-700 bg-emerald-50 ring-2 ring-emerald-700' : 'border-zinc-300'}`}>{option}</button>
            ))}
          </div>
        </fieldset>

        <label className="grid gap-2 font-bold">Title<input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={120} required className="h-12 rounded-md border border-zinc-300 px-4" /></label>
        <label className="grid gap-2 font-bold">Details<textarea value={details} onChange={(event) => setDetails(event.target.value)} maxLength={3000} required rows={5} className="rounded-md border border-zinc-300 p-4" /></label>

        {style !== 'text' && (
          <label className="grid gap-2 font-bold">{style === 'photos' ? 'Photos' : 'Video'}
            <input
              type="file"
              accept={style === 'photos' ? 'image/jpeg,image/png,image/webp' : 'video/mp4,video/webm'}
              multiple={style === 'photos'}
              onChange={(event) => {
                const selected = Array.from(event.target.files || [])
                setFiles(selected)
                previews.forEach((preview) => URL.revokeObjectURL(preview))
                setPreviews(selected.map((file) => URL.createObjectURL(file)))
              }}
              className="block w-full rounded-md border border-zinc-300 bg-white p-2 file:mr-3 file:rounded-md file:border-0 file:bg-emerald-700 file:px-4 file:py-2 file:font-bold file:text-white"
            />
            <span className="text-sm font-normal text-zinc-600">Photos: JPG, PNG or WebP, up to 5 MB each. Videos: MP4 or WebM, up to 25 MB.</span>
          </label>
        )}

        <label className="grid gap-2 font-bold">Category<select value={categoryId} onChange={(event) => setCategoryId(event.target.value)} required className="h-12 rounded-md border border-zinc-300 px-4"><option value="">Choose category</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}<option value="custom">My category is missing</option></select></label>
        {categoryId === 'custom' && <label className="grid gap-2 font-bold">Suggested category<input value={customCategory} onChange={(event) => setCustomCategory(event.target.value)} required maxLength={80} className="h-12 rounded-md border border-zinc-300 px-4" /></label>}

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-2 font-bold">Country<input value={country} onChange={(event) => setCountry(event.target.value)} required maxLength={80} className="h-12 rounded-md border border-zinc-300 px-4" /></label>
          <label className="grid gap-2 font-bold">City<input value={city} onChange={(event) => setCity(event.target.value)} maxLength={80} className="h-12 rounded-md border border-zinc-300 px-4" /></label>
        </div>
        <label className="grid gap-2 font-bold">Price (RWF, optional)<input value={price} onChange={(event) => setPrice(event.target.value)} inputMode="decimal" className="h-12 rounded-md border border-zinc-300 px-4" /></label>

        {error && <p className="rounded-md border border-red-300 bg-red-50 p-3 text-red-800" role="alert">{error}</p>}
        <button disabled={loading} className="h-12 rounded-md bg-emerald-700 px-5 font-bold text-white disabled:opacity-60">{loading ? 'Submitting...' : 'Submit for approval'}</button>
      </form>

      <aside className="lg:sticky lg:top-6 lg:self-start" aria-label="Live advert preview">
        <p className="mb-3 font-bold text-emerald-800">Live preview</p>
        <article className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm">
          {style !== 'text' && (previews[0] ? (
            style === 'photos'
              ? <img src={previews[0]} alt="Preview of the first uploaded advert photo" className="mb-4 max-h-52 w-full rounded-md object-cover" />
              : <video src={previews[0]} controls className="mb-4 max-h-52 w-full rounded-md bg-black" />
          ) : <div className="mb-4 flex min-h-52 items-center justify-center rounded-md bg-emerald-50 text-emerald-800">{style === 'photos' ? 'Photo preview' : 'Video preview'}</div>)}
          <h2 className="text-2xl font-black">{title || 'Your advert title'}</h2>
          <p className="mt-3 whitespace-pre-wrap text-zinc-700">{details || 'Describe what you are advertising.'}</p>
          <p className="mt-5 font-bold">{price ? `${price} RWF` : 'Price on request'}</p>
          <p className="mt-1 text-sm text-zinc-600">{city ? `${city}, ` : ''}{country}</p>
        </article>
      </aside>
    </div>
  )
}
