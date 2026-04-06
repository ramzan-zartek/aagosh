'use client'

import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useState, useEffect } from 'react'
import useSWR from 'swr'
import { cityService } from '@/services/api/city-service'
import { categoryService } from '@/services/api/category-service'
import { useLocation } from '@/hooks/use-location'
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
  const { selectedCity } = useLocation()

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
  const [mobileOpen, setMobileOpen] = useState(false)

  // Sync with header location selector
  useEffect(() => {
    const newCity = selectedCity?.slug || ''
    if (newCity !== city) {
      setCity(newCity)
    }
  }, [selectedCity])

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
    setMobileOpen(false)
  }

  const clearFilters = () => {
    setBudgetMin(''); setBudgetMax(''); setCapacityMin(''); setCapacityMax('')
    setRoomsMin(''); setRatingMin(''); setVerified(false)
    setCity(''); setSubcategory(''); setFeatured(false)
    router.push(pathname)
    setMobileOpen(false)
  }

  const filterContent = (
    <div className="space-y-8">
      {/* City */}
      {config.city && cities && cities.length > 0 && (
        <div className="space-y-3">
          <label className="text-xs font-bold uppercase tracking-widest text-[var(--color-on-surface)]">{t('city')}</label>
          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="input-editorial w-full px-3 py-2 rounded-sm text-sm"
          >
            <option value="">All Cities</option>
            {cities.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}
          </select>
        </div>
      )}

      {/* Subcategory */}
      {config.subcategory && currentCategory && currentCategory.subcategories.length > 0 && (
        <div className="space-y-3">
          <label className="text-xs font-bold uppercase tracking-widest text-[var(--color-on-surface)]">{t('subcategory')}</label>
          <select
            value={subcategory}
            onChange={(e) => setSubcategory(e.target.value)}
            className="input-editorial w-full px-3 py-2 rounded-sm text-sm"
          >
            <option value="">All</option>
            {currentCategory.subcategories.map((sc) => <option key={sc.id} value={sc.slug}>{sc.name}</option>)}
          </select>
        </div>
      )}

      {/* Budget Range */}
      {config.budget && (
        <div className="space-y-3">
          <label className="text-xs font-bold uppercase tracking-widest flex justify-between text-[var(--color-on-surface)]">
            {t('budget')}
            <span className="text-[var(--color-primary)] italic font-headline text-xs font-normal">
              {budgetMin || budgetMax ? 'Custom' : 'Any'}
            </span>
          </label>
          <div className="flex gap-2">
            <input
              type="number"
              value={budgetMin}
              onChange={(e) => setBudgetMin(e.target.value)}
              placeholder="Min"
              className="input-editorial w-full px-3 py-2 rounded-sm text-sm"
            />
            <input
              type="number"
              value={budgetMax}
              onChange={(e) => setBudgetMax(e.target.value)}
              placeholder="Max"
              className="input-editorial w-full px-3 py-2 rounded-sm text-sm"
            />
          </div>
        </div>
      )}

      {/* Guest Capacity */}
      {config.capacity && (
        <div className="space-y-3">
          <label className="text-xs font-bold uppercase tracking-widest text-[var(--color-on-surface)]">{t('capacity')}</label>
          <div className="grid grid-cols-1 gap-2">
            {[
              { min: '', max: '200', label: '0 - 200 Guests' },
              { min: '200', max: '500', label: '200 - 500 Guests' },
              { min: '500', max: '', label: '500+ Guests' },
            ].map((opt) => (
              <label key={opt.label} className="flex items-center gap-3 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={capacityMin === opt.min && capacityMax === opt.max}
                  onChange={() => {
                    if (capacityMin === opt.min && capacityMax === opt.max) {
                      setCapacityMin(''); setCapacityMax('')
                    } else {
                      setCapacityMin(opt.min); setCapacityMax(opt.max)
                    }
                  }}
                  className="w-4 h-4 border-[var(--color-outline-variant)] text-[var(--color-primary)] focus:ring-[var(--color-primary)] rounded-sm"
                />
                <span className="text-sm text-[var(--color-on-surface)] group-hover:text-[var(--color-primary)] transition-colors">
                  {opt.label}
                </span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Rooms */}
      {config.rooms && (
        <div className="space-y-3">
          <label className="text-xs font-bold uppercase tracking-widest text-[var(--color-on-surface)]">{t('rooms')}</label>
          <input
            type="number"
            value={roomsMin}
            onChange={(e) => setRoomsMin(e.target.value)}
            placeholder="Min rooms"
            className="input-editorial w-full px-3 py-2 rounded-sm text-sm"
          />
        </div>
      )}

      {/* Rating */}
      {config.rating && (
        <div className="space-y-3 border-t border-[var(--color-outline-variant)]/20 pt-6">
          <label className="text-xs font-bold uppercase tracking-widest text-[var(--color-on-surface)]">{t('rating')}</label>
          <div className="flex gap-2">
            {['4', '4.5', '5'].map((val) => (
              <button
                key={val}
                onClick={() => setRatingMin(ratingMin === val ? '' : val)}
                className={`w-12 h-8 rounded-sm flex items-center justify-center text-xs font-bold transition-colors ${
                  ratingMin === val
                    ? 'bg-[var(--color-primary)] text-white'
                    : 'bg-[var(--color-surface-container-high)] text-[var(--color-primary)] hover:bg-[var(--color-primary-fixed)]'
                }`}
              >
                {val}+
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Toggles */}
      {(config.verified || config.featured) && (
        <div className="space-y-3 border-t border-[var(--color-outline-variant)]/20 pt-6">
          <label className="text-xs font-bold uppercase tracking-widest text-[var(--color-on-surface)]">Preferences</label>
          <div className="space-y-3">
            {config.verified && (
              <label className="flex items-center justify-between group cursor-pointer">
                <span className="text-sm text-[var(--color-on-surface)]">{t('verified')} Only</span>
                <button
                  onClick={() => setVerified(!verified)}
                  className={`w-8 h-4 rounded-full relative transition-colors ${verified ? 'bg-[var(--color-primary)]' : 'bg-[var(--color-outline-variant)]'}`}
                >
                  <div className={`absolute top-1 w-2 h-2 bg-white rounded-full transition-all ${verified ? 'right-1' : 'left-1'}`} />
                </button>
              </label>
            )}
            {config.featured && (
              <label className="flex items-center justify-between group cursor-pointer">
                <span className="text-sm text-[var(--color-on-surface)]">{t('featured')} Only</span>
                <button
                  onClick={() => setFeatured(!featured)}
                  className={`w-8 h-4 rounded-full relative transition-colors ${featured ? 'bg-[var(--color-primary)]' : 'bg-[var(--color-outline-variant)]'}`}
                >
                  <div className={`absolute top-1 w-2 h-2 bg-white rounded-full transition-all ${featured ? 'right-1' : 'left-1'}`} />
                </button>
              </label>
            )}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="space-y-3 pt-4">
        <button
          onClick={applyFilters}
          className="btn-gold w-full py-3 rounded-sm text-xs tracking-widest"
        >
          {t('apply')}
        </button>
        <button
          onClick={clearFilters}
          className="w-full py-3 text-xs uppercase tracking-widest text-[var(--color-secondary)] hover:text-[var(--color-primary)] transition-colors"
        >
          {t('clear')}
        </button>
      </div>
    </div>
  )

  return (
    <>
      {/* Mobile filter toggle */}
      <button
        onClick={() => setMobileOpen(true)}
        className="lg:hidden btn-ghost flex items-center gap-2 px-4 py-2 rounded-sm text-xs uppercase tracking-widest mb-4"
      >
        <span className="material-symbols-outlined text-sm">tune</span>
        Filters
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <div className="absolute right-0 top-0 h-full w-80 bg-[var(--color-surface)] overflow-y-auto p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-headline italic text-2xl text-[var(--color-primary)]">The Curator</h3>
              <button onClick={() => setMobileOpen(false)}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            {filterContent}
          </div>
        </div>
      )}

      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-72 shrink-0 space-y-8">
        <div className="space-y-2">
          <h3 className="font-headline italic text-2xl text-[var(--color-primary)]">The Curator</h3>
          <p className="text-xs uppercase tracking-widest text-[var(--color-secondary)]">Luxury Event Boutique</p>
        </div>
        <div className="bg-[var(--color-surface-container-low)] p-6 rounded-lg">
          {filterContent}
        </div>
      </aside>
    </>
  )
}
