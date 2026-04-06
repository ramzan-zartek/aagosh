'use client'

import { useAuth } from '@/hooks/use-auth'
import { useRouter, usePathname } from 'next/navigation'
import { useEffect } from 'react'

const PUBLIC_PATHS = ['/vendor/login', '/vendor/register']

export function VendorAuthGuard({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated, logout } = useAuth()
  const router = useRouter()
  const pathname = usePathname()
  const isPublicPath = PUBLIC_PATHS.includes(pathname)

  useEffect(() => {
    if (isPublicPath) return
    if (!isAuthenticated) { router.replace('/vendor/login'); return }
    if (user?.role !== 'vendor') {
      // Clear non-vendor session and redirect
      logout().then(() => router.replace('/vendor/login'))
    }
  }, [isAuthenticated, user, isPublicPath, router, logout])

  if (isPublicPath) return <>{children}</>
  if (!isAuthenticated || user?.role !== 'vendor') return null

  return <>{children}</>
}
