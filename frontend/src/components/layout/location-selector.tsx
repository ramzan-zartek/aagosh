'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import useSWR from 'swr'
import { cityService } from '@/services/api/city-service'
import { useLocation } from '@/hooks/use-location'
import type { City } from '@/types'

// Pages where city selection auto-updates the URL for server-side filtering
const FILTERABLE_PATHS = ['/venues', '/vendors', '/in/en']

export function LocationSelector() {
  const { selectedCity, setCity, setCities } = useLocation()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const { data: citiesData } = useSWR('header-cities', () =>
    cityService.list().then((r) => r.data.results)
  )

  useEffect(() => {
    if (citiesData) setCities(citiesData)
  }, [citiesData, setCities])

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const isFilterablePage = FILTERABLE_PATHS.some((p) => pathname.includes(p) || pathname === p)

  const handleSelectCity = (city: City | null) => {
    setCity(city)
    setOpen(false)

    // Auto-update URL so server re-fetches with city filter
    if (isFilterablePage) {
      const params = new URLSearchParams(searchParams.toString())
      if (city) {
        params.set('city', city.slug)
      } else {
        params.delete('city')
      }
      params.delete('page')
      router.push(`${pathname}?${params.toString()}`)
    }
  }

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 transition-colors duration-200"
        style={{ color: 'var(--color-on-surface-variant)' }}
        onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--color-primary)')}
        onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--color-on-surface-variant)')}
      >
        <span className="material-symbols-outlined text-[16px]">location_on</span>
        <span className="text-[0.7rem] font-semibold tracking-[0.1em] uppercase">
          {selectedCity ? selectedCity.name : 'All Cities'}
        </span>
        <span className="material-symbols-outlined text-[14px]">
          {open ? 'expand_less' : 'expand_more'}
        </span>
      </button>

      {open && (
        <div
          className="absolute top-full left-0 mt-2 min-w-[180px] rounded-sm overflow-hidden z-50"
          style={{
            background: 'white',
            border: '1px solid var(--color-outline-variant)',
            boxShadow: 'var(--shadow-elevated)',
          }}
        >
          <button
            onClick={() => handleSelectCity(null)}
            className="w-full text-left px-4 py-2.5 text-sm transition-colors flex items-center gap-2"
            style={{
              color: !selectedCity ? 'var(--color-primary)' : 'var(--color-on-surface)',
              background: !selectedCity ? 'rgba(119,90,25,0.05)' : 'transparent',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--color-surface-container-low)')}
            onMouseLeave={(e) => (e.currentTarget.style.background = !selectedCity ? 'rgba(119,90,25,0.05)' : 'transparent')}
          >
            <span className="material-symbols-outlined text-[16px]">public</span>
            All Cities
          </button>

          {citiesData?.map((city: City) => (
            <button
              key={city.id}
              onClick={() => handleSelectCity(city)}
              className="w-full text-left px-4 py-2.5 text-sm transition-colors flex items-center gap-2"
              style={{
                color: selectedCity?.id === city.id ? 'var(--color-primary)' : 'var(--color-on-surface)',
                background: selectedCity?.id === city.id ? 'rgba(119,90,25,0.05)' : 'transparent',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--color-surface-container-low)')}
              onMouseLeave={(e) => (e.currentTarget.style.background = selectedCity?.id === city.id ? 'rgba(119,90,25,0.05)' : 'transparent')}
            >
              <span className="material-symbols-outlined text-[16px]">location_on</span>
              {city.name}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
