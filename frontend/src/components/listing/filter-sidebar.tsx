'use client'

import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useState } from 'react'

interface FilterConfig {
  budget?: boolean
  capacity?: boolean
  rooms?: boolean
  rating?: boolean
  verified?: boolean
}

export function FilterSidebar({ config }: { config: FilterConfig }) {
  const t = useTranslations('common')
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const [budgetMin, setBudgetMin] = useState(searchParams.get('budget_min') || '')
  const [budgetMax, setBudgetMax] = useState(searchParams.get('budget_max') || '')
  const [capacityMin, setCapacityMin] = useState(searchParams.get('capacity_min') || '')
  const [capacityMax, setCapacityMax] = useState(searchParams.get('capacity_max') || '')
  const [roomsMin, setRoomsMin] = useState(searchParams.get('rooms_min') || '')
  const [ratingMin, setRatingMin] = useState(searchParams.get('rating_min') || '')
  const [verified, setVerified] = useState(searchParams.get('is_verified') === 'true')

  const applyFilters = () => {
    const params = new URLSearchParams(searchParams.toString())
    const set = (key: string, value: string) => {
      if (value) params.set(key, value)
      else params.delete(key)
    }
    set('budget_min', budgetMin)
    set('budget_max', budgetMax)
    set('capacity_min', capacityMin)
    set('capacity_max', capacityMax)
    set('rooms_min', roomsMin)
    set('rating_min', ratingMin)
    if (config.verified) {
      if (verified) params.set('is_verified', 'true')
      else params.delete('is_verified')
    }
    params.delete('page')
    router.push(`${pathname}?${params.toString()}`)
  }

  const clearFilters = () => {
    setBudgetMin(''); setBudgetMax(''); setCapacityMin(''); setCapacityMax('')
    setRoomsMin(''); setRatingMin(''); setVerified(false)
    router.push(pathname)
  }

  return (
    <aside className="w-full lg:w-64 shrink-0">
      <div className="sticky top-20 border border-gray-200 rounded-xl p-4 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold">{t('filters')}</h3>
          <button onClick={clearFilters} className="text-xs text-gray-500 hover:text-gray-700">{t('clear')}</button>
        </div>
        {config.budget && (
          <div>
            <label className="text-sm font-medium text-gray-700">{t('budget')}</label>
            <div className="flex gap-2 mt-1">
              <input type="number" value={budgetMin} onChange={(e) => setBudgetMin(e.target.value)} placeholder="Min" className="w-full px-2 py-1.5 border rounded text-sm" />
              <input type="number" value={budgetMax} onChange={(e) => setBudgetMax(e.target.value)} placeholder="Max" className="w-full px-2 py-1.5 border rounded text-sm" />
            </div>
          </div>
        )}
        {config.capacity && (
          <div>
            <label className="text-sm font-medium text-gray-700">{t('capacity')}</label>
            <div className="flex gap-2 mt-1">
              <input type="number" value={capacityMin} onChange={(e) => setCapacityMin(e.target.value)} placeholder="Min" className="w-full px-2 py-1.5 border rounded text-sm" />
              <input type="number" value={capacityMax} onChange={(e) => setCapacityMax(e.target.value)} placeholder="Max" className="w-full px-2 py-1.5 border rounded text-sm" />
            </div>
          </div>
        )}
        {config.rooms && (
          <div>
            <label className="text-sm font-medium text-gray-700">{t('rooms')}</label>
            <input type="number" value={roomsMin} onChange={(e) => setRoomsMin(e.target.value)} placeholder="Min rooms" className="w-full px-2 py-1.5 border rounded text-sm mt-1" />
          </div>
        )}
        {config.rating && (
          <div>
            <label className="text-sm font-medium text-gray-700">{t('rating')}</label>
            <select value={ratingMin} onChange={(e) => setRatingMin(e.target.value)} className="w-full px-2 py-1.5 border rounded text-sm mt-1">
              <option value="">Any</option>
              <option value="3">3+ stars</option>
              <option value="4">4+ stars</option>
              <option value="4.5">4.5+ stars</option>
            </select>
          </div>
        )}
        {config.verified && (
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={verified} onChange={(e) => setVerified(e.target.checked)} className="rounded" />
            {t('verified')} only
          </label>
        )}
        <button onClick={applyFilters} className="w-full py-2 bg-[var(--color-primary)] text-white rounded-lg text-sm hover:bg-[var(--color-primary-light)] transition">{t('apply')}</button>
      </div>
    </aside>
  )
}
