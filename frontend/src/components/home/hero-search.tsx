'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'

export function HeroSearch() {
  const t = useTranslations('home')
  const router = useRouter()
  const [query, setQuery] = useState('')

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (query.trim()) {
      router.push(`/in/en/venues?search=${encodeURIComponent(query)}`)
    }
  }

  return (
    <section className="relative bg-[var(--color-primary)] text-white py-20 px-4">
      <div className="max-w-3xl mx-auto text-center">
        <h1 className="text-3xl md:text-5xl font-bold mb-4">{t('heroTitle')}</h1>
        <p className="text-lg text-blue-100 mb-8">{t('heroSubtitle')}</p>
        <form onSubmit={handleSearch} className="flex gap-2 max-w-lg mx-auto">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('searchPlaceholder')}
            className="flex-1 px-4 py-3 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-300"
          />
          <button
            type="submit"
            className="px-6 py-3 bg-[var(--color-accent)] text-white rounded-lg hover:bg-red-600 transition font-medium"
          >
            Search
          </button>
        </form>
      </div>
    </section>
  )
}
