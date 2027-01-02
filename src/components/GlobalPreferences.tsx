'use client'

import { useEffect, useState } from 'react'
import en from '@/locales/ui.en.json'
import rw from '@/locales/ui.rw.json'
import fr from '@/locales/ui.fr.json'

const dictionaries = { en, rw, fr }
type Language = keyof typeof dictionaries
type ThemeChoice = 'light' | 'dark' | 'system'

const originalText = new WeakMap<Text, string>()
const translatedText = new WeakMap<Text, string>()
const originalAttributes = new WeakMap<Element, Map<string, string>>()
const translatedAttributes = new WeakMap<Element, Map<string, string>>()

function translateDom(root: ParentNode, language: Language) {
  const dictionary = dictionaries[language] as Record<string, string>
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  let current = walker.nextNode()
  while (current) {
    const textNode = current as Text
    const parent = textNode.parentElement
    if (parent && !parent.closest('[translate="no"], [data-user-content], input, textarea, [contenteditable="true"], script, style, code, pre')) {
      const existingOriginal = originalText.get(textNode)
      const lastTranslation = translatedText.get(textNode)
      const currentValue = textNode.nodeValue || ''
      const source = existingOriginal !== undefined && currentValue === lastTranslation ? existingOriginal : currentValue
      if (existingOriginal === undefined || currentValue !== lastTranslation) originalText.set(textNode, source)
      const leading = source.match(/^\s*/)?.[0] || ''
      const trailing = source.match(/\s*$/)?.[0] || ''
      const key = source.trim()
      const translated = language === 'en' ? key : dictionary[key] || key
      const nextValue = `${leading}${translated}${trailing}`
      translatedText.set(textNode, nextValue)
      if (textNode.nodeValue !== nextValue) textNode.nodeValue = nextValue
    }
    current = walker.nextNode()
  }

  const elements = root instanceof Element ? [root, ...Array.from(root.querySelectorAll('*'))] : Array.from((root as Document).querySelectorAll('*'))
  for (const element of elements) {
    if (element.closest('[translate="no"], [data-user-content], [contenteditable="true"], script, style, code, pre')) continue
    for (const attribute of ['placeholder', 'aria-label', 'title']) {
      const value = element.getAttribute(attribute)
      if (value === null) continue
      let originals = originalAttributes.get(element)
      if (!originals) {
        originals = new Map()
        originalAttributes.set(element, originals)
      }
      let translated = translatedAttributes.get(element)
      if (!translated) {
        translated = new Map()
        translatedAttributes.set(element, translated)
      }
      const source = originals.has(attribute) && value === translated.get(attribute) ? originals.get(attribute)! : value
      originals.set(attribute, source)
      const result = language === 'en' ? source : dictionary[source] || source
      translated.set(attribute, result)
      if (value !== result) element.setAttribute(attribute, result)
    }
  }
}

function languageFromCountry(country: string): Language {
  const normalized = country.trim().toLowerCase()
  if (normalized === 'rwanda') return 'rw'
  if (['france', 'burundi', 'democratic republic of the congo', 'senegal', 'cameroon', 'ivory coast', 'côte d’ivoire', 'madagascar', 'benin', 'togo', 'mali', 'niger', 'chad', 'guinea'].includes(normalized)) return 'fr'
  return 'en'
}

function applyTheme(choice: ThemeChoice) {
  const resolved = choice === 'system'
    ? window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
    : choice
  document.documentElement.dataset.theme = resolved
  document.documentElement.dataset.themeChoice = choice
}

export default function GlobalPreferences({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>('en')
  const [theme, setTheme] = useState<ThemeChoice>('system')

  useEffect(() => {
    let cancelled = false
    const storedLanguage = localStorage.getItem('amamaza-language') as Language | null
    const storedTheme = (localStorage.getItem('amamaza-theme') as ThemeChoice | null) || 'system'

    async function initializeLanguage() {
      if (storedLanguage && storedLanguage in dictionaries) {
        if (!cancelled) setLanguage(storedLanguage)
        return
      }
      try {
        const { createClient } = await import('@/lib/supabase/client')
        const supabase = createClient()
        const { data: { user } } = await supabase.auth.getUser()
        if (user) {
          const { data: profile } = await supabase.from('profiles').select('language,country').eq('id', user.id).maybeSingle()
          const profileLanguage = profile?.language as Language | undefined
          const chosen = profileLanguage && profileLanguage !== 'en' ? profileLanguage : languageFromCountry(profile?.country || '')
          if (!cancelled) {
            setLanguage(chosen)
            localStorage.setItem('amamaza-language', chosen)
          }
        }
      } catch {
        if (!cancelled) setLanguage('en')
      }
    }

    setTheme(storedTheme)
    applyTheme(storedTheme)
    initializeLanguage()
    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    document.documentElement.lang = language
    translateDom(document.body, language)
    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.type === 'childList') mutation.addedNodes.forEach((node) => {
          if (node instanceof HTMLElement || node instanceof DocumentFragment) translateDom(node, language)
        })
        if (mutation.type === 'characterData' && mutation.target instanceof Text) translateDom(mutation.target.parentElement || document.body, language)
      }
    })
    observer.observe(document.body, { subtree: true, childList: true, characterData: true })
    return () => observer.disconnect()
  }, [language])

  useEffect(() => {
    function syncLanguage(event: Event) {
      if (event instanceof CustomEvent && typeof event.detail === 'string' && event.detail in dictionaries) {
        setLanguage(event.detail as Language)
      }
    }

    window.addEventListener('amamaza-language-change', syncLanguage)
    return () => window.removeEventListener('amamaza-language-change', syncLanguage)
  }, [])

  function changeLanguage(value: string) {
    if (!(value in dictionaries)) return
    const next = value as Language
    setLanguage(next)
    localStorage.setItem('amamaza-language', next)
    window.dispatchEvent(new CustomEvent('amamaza-language-change', { detail: next }))
  }

  function changeTheme(value: string) {
    if (!['light', 'dark', 'system'].includes(value)) return
    const next = value as ThemeChoice
    setTheme(next)
    localStorage.setItem('amamaza-theme', next)
    applyTheme(next)
  }

  return (
    <>
      {children}
      <aside className="global-preferences" aria-label="Language and appearance preferences">
        <label><span className="sr-only">Language</span><select aria-label="Language" value={language} onChange={(event) => changeLanguage(event.target.value)}><option value="en">English</option><option value="rw">Kinyarwanda</option><option value="fr">Français</option></select></label>
        <label><span className="sr-only">Theme</span><select aria-label="Theme" value={theme} onChange={(event) => changeTheme(event.target.value)}><option value="light">Light</option><option value="dark">Dark</option><option value="system">System</option></select></label>
      </aside>
    </>
  )
}
