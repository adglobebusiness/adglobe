'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Check, ChevronLeft, ChevronRight, ImagePlus, MapPin, Phone, WalletCards } from 'lucide-react'

type Category = { id: number; name: string }

const steps = ['Category', 'Media', 'Details', 'Location', 'Contact & payment', 'Preview']

export default function AdvertWizard({ categories }: { categories: Category[] }) {
  const router = useRouter()
  const [step, setStep] = useState(0)
  const [categoryId, setCategoryId] = useState(categories[0]?.id?.toString() || '')
  const [customCategory, setCustomCategory] = useState('')
  const [style, setStyle] = useState<'photos' | 'videos' | 'text'>('photos')
  const [title, setTitle] = useState('')
  const [details, setDetails] = useState('')
  const [price, setPrice] = useState('')
  const [country, setCountry] = useState('Rwanda')
  const [city, setCity] = useState('')
  const [mapLocation, setMapLocation] = useState('')
  const [phone, setPhone] = useState('')
  const [whatsapp, setWhatsapp] = useState('')
  const [email, setEmail] = useState('')
  const [paymentNumber, setPaymentNumber] = useState('')
  const [joinUrl, setJoinUrl] = useState('')
  const [chatEnabled, setChatEnabled] = useState(true)
  const [files, setFiles] = useState<File[]>([])
  const [previews, setPreviews] = useState<string[]>([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const categoryName = useMemo(() => {
    if (categoryId === 'custom') return customCategory
    return categories.find((category) => category.id.toString() === categoryId)?.name || ''
  }, [categoryId, customCategory, categories])

  function validateStep() {
    setError('')
    if (step === 0 && (!categoryId || (categoryId === 'custom' && customCategory.trim().length < 2))) return 'Choose a category or suggest a missing one.'
    if (step === 1 && style !== 'text' && files.length === 0) return 'Add at least one file, or choose Text only.'
    if (step === 2 && (title.trim().length < 3 || details.trim().length < 10)) return 'Add a title and at least 10 characters of details.'
    if (step === 3 && country.trim().length < 2) return 'Choose a country.'
    return ''
  }

  function nextStep() {
    const validationError = validateStep()
    if (validationError) setError(validationError)
    else setStep((current) => Math.min(current + 1, steps.length - 1))
  }

  async function publish() {
    setLoading(true)
    setError('')
    const formData = new FormData()
    formData.set('title', title)
    formData.set('details', details)
    formData.set('style', style)
    formData.set('categoryId', categoryId === 'custom' ? '' : categoryId)
    formData.set('categoryName', categoryName)
    formData.set('customCategory', categoryId === 'custom' ? customCategory : '')
    formData.set('country', country)
    formData.set('city', city)
    formData.set('mapLocation', mapLocation)
    formData.set('phone', phone)
    formData.set('whatsapp', whatsapp)
    formData.set('email', email)
    formData.set('paymentNumber', paymentNumber)
    formData.set('joinUrl', joinUrl)
    formData.set('chatEnabled', String(chatEnabled))
    formData.set('price', price)
    files.forEach((file) => formData.append('files', file))

    const response = await fetch('/api/adverts', { method: 'POST', body: formData })
    const result = await response.json()
    if (!response.ok) setError(result.error || 'The advert could not be published.')
    else router.push('/advertiser/adverts')
    setLoading(false)
  }

  function updateFiles(selected: File[]) {
    previews.forEach((preview) => URL.revokeObjectURL(preview))
    setFiles(selected)
    setPreviews(selected.map((file) => URL.createObjectURL(file)))
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[240px_minmax(0,1fr)_360px]">
      <aside className="rounded-lg border border-zinc-200 bg-white p-4" aria-label="Advert creation steps">
        <ol className="grid gap-2">
          {steps.map((label, index) => (
            <li key={label}><button type="button" onClick={() => index <= step && setStep(index)} disabled={index > step} className={`flex min-h-12 w-full items-center gap-3 rounded-md px-3 text-left font-bold ${index === step ? 'bg-emerald-50 text-emerald-900' : index < step ? 'text-zinc-800' : 'text-zinc-400'}`}>{index < step ? <Check size={18} /> : <span className="flex h-7 w-7 items-center justify-center rounded-full border text-sm">{index + 1}</span>}<span>{label}</span></button></li>
          ))}
        </ol>
      </aside>

      <section className="rounded-lg border border-zinc-200 bg-white p-5 sm:p-6" aria-live="polite">
        {step === 0 && <div><h2 className="text-2xl font-black">Choose a category</h2><p className="mt-2 text-zinc-600">Help buyers find your advert.</p><fieldset className="mt-6 grid gap-3 sm:grid-cols-2">{categories.map((category) => <button key={category.id} type="button" onClick={() => setCategoryId(category.id.toString())} className={`min-h-16 rounded-md border p-4 text-left font-bold ${categoryId === category.id.toString() ? 'border-emerald-700 bg-emerald-50 ring-2 ring-emerald-700' : 'border-zinc-300'}`}>{category.name}</button>) }<button type="button" onClick={() => setCategoryId('custom')} className={`min-h-16 rounded-md border p-4 text-left font-bold ${categoryId === 'custom' ? 'border-emerald-700 bg-emerald-50 ring-2 ring-emerald-700' : 'border-zinc-300'}`}>Other / missing category</button></fieldset>{categoryId === 'custom' && <label className="mt-5 grid gap-2 font-bold">Your category name<input value={customCategory} onChange={(event) => setCustomCategory(event.target.value)} maxLength={80} className="h-12 rounded-md border border-zinc-300 px-4" /></label>}</div>}

        {step === 1 && <div><h2 className="text-2xl font-black">Choose advert media</h2><div className="mt-5 grid grid-cols-3 gap-3">{(['photos','videos','text'] as const).map((option) => <button key={option} type="button" onClick={() => { setStyle(option); if (option === 'text') { setFiles([]); setPreviews([]) } }} aria-pressed={style === option} className={`min-h-20 rounded-md border px-3 font-bold capitalize ${style === option ? 'border-emerald-700 bg-emerald-50 ring-2 ring-emerald-700' : 'border-zinc-300'}`}>{option}</button>)}</div>{style !== 'text' && <label className="mt-5 grid gap-2 font-bold"><span className="flex items-center gap-2"><ImagePlus size={20} />Upload {style}</span><input type="file" accept={style === 'photos' ? 'image/jpeg,image/png,image/webp' : 'video/mp4,video/webm'} multiple={style === 'photos'} onChange={(event) => updateFiles(Array.from(event.target.files || []))} className="block w-full rounded-md border border-zinc-300 p-2 file:mr-3 file:rounded-md file:border-0 file:bg-emerald-700 file:px-4 file:py-2 file:font-bold file:text-white" /><span className="text-sm font-normal text-zinc-600">Photos: 5 MB each. Video: 25 MB. You can use text only.</span></label>}</div>}

        {step === 2 && <div><h2 className="text-2xl font-black">Title and details</h2><div className="mt-5 grid gap-4"><label className="grid gap-2 font-bold">Title<input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={120} className="h-12 rounded-md border border-zinc-300 px-4" /></label><label className="grid gap-2 font-bold">Details<textarea value={details} onChange={(event) => setDetails(event.target.value)} maxLength={3000} rows={7} className="rounded-md border border-zinc-300 p-4" /></label><label className="grid gap-2 font-bold">Price in RWF (optional)<input value={price} onChange={(event) => setPrice(event.target.value)} inputMode="decimal" className="h-12 rounded-md border border-zinc-300 px-4" /></label></div></div>}

        {step === 3 && <div><h2 className="text-2xl font-black">Location</h2><p className="mt-2 text-zinc-600">Tell buyers where the product or service is available.</p><div className="mt-5 grid gap-4 sm:grid-cols-2"><label className="grid gap-2 font-bold">Country<input value={country} onChange={(event) => setCountry(event.target.value)} className="h-12 rounded-md border border-zinc-300 px-4" /></label><label className="grid gap-2 font-bold">City<input value={city} onChange={(event) => setCity(event.target.value)} className="h-12 rounded-md border border-zinc-300 px-4" /></label></div><label className="mt-4 grid gap-2 font-bold"><span className="flex items-center gap-2"><MapPin size={20} />Map link or area (optional)</span><input value={mapLocation} onChange={(event) => setMapLocation(event.target.value)} placeholder="Google Maps link or area name" className="h-12 rounded-md border border-zinc-300 px-4" /></label></div>}

        {step === 4 && <div><h2 className="text-2xl font-black">Contact and payment</h2><div className="mt-5 grid gap-4"><label className="flex min-h-12 items-center gap-3 rounded-md border border-zinc-300 px-4 font-bold"><input type="checkbox" checked={chatEnabled} onChange={(event) => setChatEnabled(event.target.checked)} className="h-5 w-5" />Allow Amamaza chat</label><label className="grid gap-2 font-bold"><span className="flex items-center gap-2"><Phone size={20} />Phone number (optional)</span><input value={phone} onChange={(event) => setPhone(event.target.value)} inputMode="tel" className="h-12 rounded-md border border-zinc-300 px-4" /></label><label className="grid gap-2 font-bold">WhatsApp number (optional)<input value={whatsapp} onChange={(event) => setWhatsapp(event.target.value)} inputMode="tel" className="h-12 rounded-md border border-zinc-300 px-4" /></label><label className="grid gap-2 font-bold">Email (optional)<input value={email} onChange={(event) => setEmail(event.target.value)} type="email" className="h-12 rounded-md border border-zinc-300 px-4" /></label><label className="grid gap-2 font-bold"><span className="flex items-center gap-2"><WalletCards size={20} />Mobile money or payment number (optional)</span><input value={paymentNumber} onChange={(event) => setPaymentNumber(event.target.value)} className="h-12 rounded-md border border-zinc-300 px-4" /></label><label className="grid gap-2 font-bold">Join or booking link (optional)<input value={joinUrl} onChange={(event) => setJoinUrl(event.target.value)} type="url" className="h-12 rounded-md border border-zinc-300 px-4" /></label></div></div>}

        {step === 5 && <div><h2 className="text-2xl font-black">Preview and publish</h2><p className="mt-2 text-zinc-600">Check everything before publishing.</p></div>}

        {error && <p className="mt-5 rounded-md border border-red-300 bg-red-50 p-3 font-bold text-red-800" role="alert">{error}</p>}
        <div className="mt-6 flex items-center justify-between gap-3"><button type="button" disabled={step === 0} onClick={() => setStep((current) => Math.max(current - 1, 0))} className="flex min-h-12 items-center gap-2 rounded-md border border-zinc-300 px-4 font-bold disabled:opacity-40"><ChevronLeft size={18} />Back</button>{step < 5 ? <button type="button" onClick={nextStep} className="flex min-h-12 items-center gap-2 rounded-md bg-emerald-700 px-5 font-bold text-white">Continue<ChevronRight size={18} /></button> : <button type="button" onClick={publish} disabled={loading} className="flex min-h-12 items-center gap-2 rounded-md bg-emerald-700 px-5 font-bold text-white disabled:opacity-60">{loading ? 'Publishing...' : 'Publish advert'}</button>}</div>
      </section>

      <aside className="h-fit rounded-lg border border-zinc-200 bg-white p-5 xl:sticky xl:top-6" aria-label="Live advert preview"><p className="text-sm font-bold text-emerald-700">Live preview</p>{style !== 'text' && (previews[0] ? (style === 'photos' ? <img src={previews[0]} alt="Preview of uploaded advert media" className="mt-4 max-h-56 w-full rounded-md object-cover" /> : <video src={previews[0]} controls className="mt-4 max-h-56 w-full rounded-md bg-black" />) : <div className="mt-4 flex h-52 items-center justify-center rounded-md bg-emerald-50 text-emerald-800">{style === 'photos' ? 'Photo preview' : 'Video preview'}</div>)}<h2 className="mt-4 text-2xl font-black">{title || 'Advert title'}</h2><p className="mt-3 whitespace-pre-wrap text-zinc-700">{details || 'Advert details will appear here.'}</p><p className="mt-5 font-black">{price ? `${price} RWF` : 'Price on request'}</p><p className="mt-1 text-sm text-zinc-600">{city ? `${city}, ` : ''}{country}</p><div className="mt-4 grid gap-2 text-sm font-bold">{chatEnabled && <span>Amamaza chat</span>}{phone && <span>Phone: {phone}</span>}{whatsapp && <span>WhatsApp: {whatsapp}</span>}{paymentNumber && <span>Payment number: {paymentNumber}</span>}</div></aside>
    </div>
  )
}
