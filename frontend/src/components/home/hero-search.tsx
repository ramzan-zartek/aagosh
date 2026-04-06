'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useLocation } from '@/hooks/use-location'

export function HeroSearch() {
  const t = useTranslations('home')
  const router = useRouter()
  const { selectedCity } = useLocation()
  const [query, setQuery] = useState('')
  const [service, setService] = useState('venues')
  const [date, setDate] = useState('')

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const base = service === 'vendors' ? '/in/en/vendors' : '/in/en/venues'
    const params = new URLSearchParams()
    if (query.trim()) params.set('search', query.trim())
    if (selectedCity) params.set('city', selectedCity.slug)
    if (date) params.set('date', date)
    const qs = params.toString()
    router.push(qs ? `${base}?${qs}` : base)
  }

  return (
    <section className="relative h-[600px] md:h-[780px] flex items-center justify-center overflow-hidden px-4 md:px-8">
      {/* Background gradient placeholder */}
      <div className="absolute inset-0 z-0">
        <div className="w-full h-full bg-gradient-to-br from-[var(--color-inverse-surface)] via-[var(--color-on-surface-variant)] to-[var(--color-primary)]" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[var(--color-surface)]/20 to-[var(--color-surface)]" />
      </div>

      <div className="relative z-10 max-w-4xl w-full text-center space-y-8">
        <h1 className="font-headline italic text-4xl md:text-6xl lg:text-7xl text-white drop-shadow-2xl leading-tight">
          {t('heroTitle', { defaultMessage: 'Curating Your Most Celebrated Moments.' })}
        </h1>

        {/* Search Bar */}
        <form
          onSubmit={handleSearch}
          className="bg-white/95 backdrop-blur-xl p-2 rounded-lg shadow-2xl flex flex-col md:flex-row items-center gap-4 max-w-5xl mx-auto"
        >
          <div className="flex-1 w-full grid grid-cols-1 md:grid-cols-3 gap-4 px-4">
            <div className="flex flex-col items-start py-2">
              <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--color-primary)] mb-1">Location</span>
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('searchPlaceholder', { defaultMessage: 'Where is the event?' })}
                className="w-full bg-transparent border-b-2 border-[var(--color-outline-variant)]/15 py-1 focus:outline-none focus:border-[var(--color-primary)] text-sm font-medium"
              />
            </div>
            <div className="flex flex-col items-start py-2">
              <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--color-primary)] mb-1">Service</span>
              <select
                value={service}
                onChange={(e) => setService(e.target.value)}
                className="w-full bg-transparent border-b-2 border-[var(--color-outline-variant)]/15 py-1 focus:outline-none focus:border-[var(--color-primary)] text-sm font-medium appearance-none"
              >
                <option value="venues">Venues</option>
                <option value="vendors">Vendors</option>
              </select>
            </div>
            <div className="flex flex-col items-start py-2">
              <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--color-primary)] mb-1">Date</span>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-transparent border-b-2 border-[var(--color-outline-variant)]/15 py-1 focus:outline-none focus:border-[var(--color-primary)] text-sm font-medium"
              />
            </div>
          </div>
          <button
            type="submit"
            className="btn-gold w-full md:w-auto px-10 py-4 rounded-sm flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined text-xl">search</span>
            <span className="tracking-widest uppercase text-xs font-bold">Discover</span>
          </button>
        </form>
      </div>
    </section>
  )
}
