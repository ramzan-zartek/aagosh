'use client'

import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { useAuth } from '@/hooks/use-auth'
import { useState, useEffect } from 'react'
import { MobileNav } from './mobile-nav'

export function Header() {
  const t = useTranslations('common')
  const { user, logout } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => { setMounted(true) }, [])

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/in/en" className="text-xl font-bold text-[var(--color-primary)]">
            EZvenues
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            <Link href="/in/en/venues" className="text-gray-600 hover:text-gray-900">Venues</Link>
            <Link href="/in/en/vendors" className="text-gray-600 hover:text-gray-900">Vendors</Link>
          </nav>

          <div className="hidden md:flex items-center gap-4">
            {mounted && user ? (
              <div className="flex items-center gap-3">
                <span className="text-sm text-gray-600">{user.name || user.phone}</span>
                <button onClick={logout} className="text-sm text-gray-500 hover:text-gray-700">{t('logout')}</button>
              </div>
            ) : (
              <button
                onClick={() => window.dispatchEvent(new CustomEvent('open-login-modal'))}
                className="px-4 py-2 bg-[var(--color-primary)] text-white rounded-lg text-sm hover:bg-[var(--color-primary-light)] transition"
              >
                {t('login')}
              </button>
            )}
          </div>

          <button className="md:hidden p-2" onClick={() => setMobileOpen(!mobileOpen)}>
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {mobileOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>
      {mobileOpen && <MobileNav onClose={() => setMobileOpen(false)} />}
    </header>
  )
}
