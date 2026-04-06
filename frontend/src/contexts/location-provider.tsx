'use client'

import { createContext, useState, useCallback, useEffect, ReactNode } from 'react'
import type { City } from '@/types'

export interface LocationContextType {
  selectedCity: City | null
  setCity: (city: City | null) => void
  cities: City[]
  setCities: (cities: City[]) => void
}

export const LocationContext = createContext<LocationContextType>({
  selectedCity: null,
  setCity: () => {},
  cities: [],
  setCities: () => {},
})

export function LocationProvider({ children }: { children: ReactNode }) {
  const [selectedCity, setSelectedCity] = useState<City | null>(null)
  const [cities, setCities] = useState<City[]>([])

  useEffect(() => {
    if (typeof window === 'undefined') return
    const stored = localStorage.getItem('selected_city')
    if (stored) {
      try { setSelectedCity(JSON.parse(stored)) } catch {}
    }
  }, [])

  const setCity = useCallback((city: City | null) => {
    setSelectedCity(city)
    if (city) {
      localStorage.setItem('selected_city', JSON.stringify(city))
    } else {
      localStorage.removeItem('selected_city')
    }
  }, [])

  return (
    <LocationContext.Provider value={{ selectedCity, setCity, cities, setCities }}>
      {children}
    </LocationContext.Provider>
  )
}
