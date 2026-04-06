'use client'

import { useAuth } from '@/hooks/use-auth'
import { useRouter, usePathname } from 'next/navigation'
import { useEffect } from 'react'

export function AdminAuthGuard({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated, logout } = useAuth()
  const router = useRouter()
  const pathname = usePathname()
  const isLoginPage = pathname === '/admin-panel/login'

  useEffect(() => {
    if (isLoginPage) return
    if (!isAuthenticated) { router.replace('/admin-panel/login'); return }
    if (user?.role !== 'admin') {
      logout().then(() => router.replace('/admin-panel/login'))
    }
  }, [isAuthenticated, user, isLoginPage, router, logout])

  if (isLoginPage) return <>{children}</>
  if (!isAuthenticated || user?.role !== 'admin') return null
  return <>{children}</>
}
