'use client'

import { useAuth } from './use-auth'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

export function useVendorAuth({ redirectIfAuth = false } = {}) {
  const auth = useAuth()
  const router = useRouter()
  const isVendor = auth.user?.role === 'vendor'

  useEffect(() => {
    if (redirectIfAuth && auth.isAuthenticated && isVendor) {
      router.replace('/vendor/dashboard')
    }
  }, [redirectIfAuth, auth.isAuthenticated, isVendor, router])

  return { ...auth, isVendor }
}
