'use client'

import { useEffect, useState } from 'react'

const languages = [
  { code: 'en', label: 'English' },
  { code: 'rw', label: 'Kinyarwanda' },
  { code: 'fr', label: 'Français' },
]

export default function LanguageSwitcher() {
  const [language, setLanguage] = useState(() =>
    typeof window === 'undefined'
      ? 'en'
      : localStorage.getItem('amamaza-language') || 'en'
  )

  useEffect(() => {
    function syncLanguage(event: Event) {
      if (event instanceof CustomEvent && typeof event.detail === 'string') {
        setLanguage(event.detail)
      }
    }

    window.addEventListener('amamaza-language-change', syncLanguage)
    return () => window.removeEventListener('amamaza-language-change', syncLanguage)
  }, [])

  function changeLanguage(code: string) {
    setLanguage(code)
    localStorage.setItem('amamaza-language', code)
    document.documentElement.lang = code
    window.dispatchEvent(new CustomEvent('amamaza-language-change', { detail: code }))
  }

  return (
    <label className="flex items-center gap-2 text-sm font-semibold">
      <span className="sr-only">Language</span>
      <select
        value={language}
        onChange={(event) => changeLanguage(event.target.value)}
        className="h-11 rounded-md border border-zinc-300 bg-white px-3 text-zinc-900 outline-none focus:ring-2 focus:ring-emerald-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
        aria-label="Language"
      >
        {languages.map((item) => (
          <option key={item.code} value={item.code}>{item.label}</option>
        ))}
      </select>
    </label>
  )
}
