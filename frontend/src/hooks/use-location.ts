'use client'

import { useContext } from 'react'
import { LocationContext } from '@/contexts/location-provider'

export function useLocation() {
  return useContext(LocationContext)
}
