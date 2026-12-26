import Link from 'next/link'

export const instant = false

export default function AdminDashboard() {
  return (
    <main className="min-h-screen bg-[#f4f6f2]">
      <header className="border-b border-zinc-200 bg-white"><div className="mx-auto flex h-20 max-w-6xl items-center justify-between px-5 sm:px-8"><Link href="/" className="text-2xl font-black text-emerald-800">Amamaza Admin</Link><Link href="/" className="font-bold underline">View site</Link></div></header>
      <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8">
        <h1 className="text-3xl font-black">Administration overview</h1>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {['Pending adverts', 'Reports', 'Users', 'Subscriptions'].map((label) => <article key={label} className="rounded-lg border border-zinc-200 bg-white p-5"><p className="text-sm font-bold text-zinc-600">{label}</p><p className="mt-3 text-3xl font-black">0</p></article>)}
        </div>
      </div>
    </main>
  )
}
