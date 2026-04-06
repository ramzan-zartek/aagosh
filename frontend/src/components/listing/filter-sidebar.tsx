'use client'

import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import useSWR from 'swr'
import { cityService } from '@/services/api/city-service'
import { categoryService } from '@/services/api/category-service'
import type { Category } from '@/types'

interface FilterConfig {
  budget?: boolean
  capacity?: boolean
  rooms?: boolean
  rating?: boolean
  verified?: boolean
  city?: boolean
  subcategory?: boolean
  featured?: boolean
  type?: 'venue' | 'vendor'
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
  const [city, setCity] = useState(searchParams.get('city') || '')
  const [subcategory, setSubcategory] = useState(searchParams.get('subcategory') || '')
  const [featured, setFeatured] = useState(searchParams.get('is_featured') === 'true')

  const { data: cities } = useSWR(
    config.city ? 'filter-cities' : null,
    () => cityService.list().then((r) => r.data.results)
  )

  const { data: categories } = useSWR(
    config.subcategory && config.type ? `filter-categories-${config.type}` : null,
    () => categoryService.list(config.type).then((r) => r.data.results)
  )

  // Find subcategories for the current category page
  const pathParts = pathname.split('/')
  const currentCategorySlug = pathParts.length >= 5 ? pathParts[4] : null
  const currentCategory = categories?.find((c: Category) => c.slug === currentCategorySlug)

  const applyFilters = () => {
    const params = new URLSearchParams(searchParams.toString())
    const set = (key: string, value: string) => {
      if (value) params.set(key, value)
      else params.delete(key)
    }
    set('budget_min', budgetMin)
    set('budget_max', budgetMax)
    if (config.capacity) {
      set('capacity_min', capacityMin)
      set('capacity_max', capacityMax)
    }
    if (config.rooms) set('rooms_min', roomsMin)
    set('rating_min', ratingMin)
    if (config.verified) {
      if (verified) params.set('is_verified', 'true')
      else params.delete('is_verified')
    }
    if (config.city) set('city', city)
    if (config.subcategory) set('subcategory', subcategory)
    if (config.featured) {
      if (featured) params.set('is_featured', 'true')
      else params.delete('is_featured')
    }
    params.delete('page')
    router.push(`${pathname}?${params.toString()}`)
  }

  const clearFilters = () => {
    setBudgetMin(''); setBudgetMax(''); setCapacityMin(''); setCapacityMax('')
    setRoomsMin(''); setRatingMin(''); setVerified(false)
    setCity(''); setSubcategory(''); setFeatured(false)
    router.push(pathname)
  }

  return (
    <aside className="w-full lg:w-64 shrink-0">
      <div className="sticky top-20 border border-gray-200 rounded-xl p-4 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold">{t('filters')}</h3>
          <button onClick={clearFilters} className="text-xs text-gray-500 hover:text-gray-700">{t('clear')}</button>
        </div>

        {config.city && cities && cities.length > 0 && (
          <div>
            <label className="text-sm font-medium text-gray-700">{t('city')}</label>
            <select value={city} onChange={(e) => setCity(e.target.value)} className="w-full px-2 py-1.5 border rounded text-sm mt-1">
              <option value="">All Cities</option>
              {cities.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}
            </select>
          </div>
        )}

        {config.subcategory && currentCategory && currentCategory.subcategories.length > 0 && (
          <div>
            <label className="text-sm font-medium text-gray-700">{t('subcategory')}</label>
            <select value={subcategory} onChange={(e) => setSubcategory(e.target.value)} className="w-full px-2 py-1.5 border rounded text-sm mt-1">
              <option value="">All</option>
              {currentCategory.subcategories.map((sc) => <option key={sc.id} value={sc.slug}>{sc.name}</option>)}
            </select>
          </div>
        )}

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
              <option value="3.5">3.5+ stars</option>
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

        {config.featured && (
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} className="rounded" />
            {t('featured')} only
          </label>
        )}

        <button onClick={applyFilters} className="w-full py-2 bg-[var(--color-primary)] text-white rounded-lg text-sm hover:bg-[var(--color-primary-light)] transition">{t('apply')}</button>
      </div>
    </aside>
  )
}
