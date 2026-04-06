'use client'

import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { useAuth } from '@/hooks/use-auth'
import { useState, useEffect } from 'react'
import { MobileNav } from './mobile-nav'
import { LocationSelector } from './location-selector'

export function Header() {
  const t = useTranslations('common')
  const { user, logout } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    setMounted(true)
    const handleScroll = () => setScrolled(window.scrollY > 8)
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <header
      className={`sticky top-0 z-50 transition-shadow duration-300 ${
        scrolled ? 'shadow-[var(--shadow-elevated)]' : ''
      }`}
      style={{ background: 'var(--color-surface)' }}
    >
      {/* Top bar */}
      <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
        <div className="flex items-center justify-between h-[68px]">

          {/* Logo + Location */}
          <div className="flex items-center gap-5">
            <Link
              href="/in/en"
              className="font-headline italic text-[1.75rem] leading-none tracking-wide"
              style={{ color: 'var(--color-primary)' }}
            >
              Aagosh
            </Link>
            <div className="hidden md:block h-6 w-px" style={{ background: 'var(--color-outline-variant)' }} />
            <div className="hidden md:block">
              <LocationSelector />
            </div>
          </div>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-8">
            {[
              { label: 'VENUES', href: '/in/en/venues' },
              { label: 'VENDORS', href: '/in/en/vendors' },
              { label: 'CONCIERGE', href: '/in/en/concierge' },
            ].map(({ label, href }) => (
              <Link
                key={label}
                href={href}
                className="text-[0.7rem] font-semibold tracking-[0.15em] uppercase transition-colors duration-200"
                style={{ color: 'var(--color-on-surface-variant)' }}
                onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--color-primary)')}
                onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--color-on-surface-variant)')}
              >
                {label}
              </Link>
            ))}

            {mounted && user ? (
              <span
                className="text-[0.7rem] font-semibold tracking-[0.15em] uppercase"
                style={{ color: 'var(--color-on-surface-variant)' }}
              >
                {user.name || user.phone}
              </span>
            ) : (
              <button
                onClick={() => window.dispatchEvent(new CustomEvent('open-login-modal'))}
                className="text-[0.7rem] font-semibold tracking-[0.15em] uppercase transition-colors duration-200"
                style={{ color: 'var(--color-on-surface-variant)' }}
                onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--color-primary)')}
                onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--color-on-surface-variant)')}
              >
                LOG IN
              </button>
            )}

            <Link
              href="/in/en/about"
              className="text-[0.7rem] font-semibold tracking-[0.15em] uppercase transition-colors duration-200"
              style={{ color: 'var(--color-on-surface-variant)' }}
              onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--color-primary)')}
              onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--color-on-surface-variant)')}
            >
              ABOUT US
            </Link>
          </nav>

          {/* Right side: Enquire + logout + hamburger */}
          <div className="flex items-center gap-4">
            {/* Enquire Now CTA */}
            <Link
              href="/in/en/enquire"
              className="hidden md:inline-flex items-center btn-gold rounded-none px-5 py-2.5 text-[0.65rem] tracking-[0.18em]"
            >
              ENQUIRE NOW
            </Link>

            {/* Logged-in: logout link */}
            {mounted && user && (
              <button
                onClick={logout}
                className="hidden md:inline-block text-[0.65rem] tracking-[0.12em] uppercase transition-colors duration-200"
                style={{ color: 'var(--color-on-surface-variant)' }}
                onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--color-primary)')}
                onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--color-on-surface-variant)')}
              >
                {t('logout')}
              </button>
            )}

            {/* Hamburger */}
            <button
              className="md:hidden p-2 -mr-2 rounded-sm"
              style={{ color: 'var(--color-on-surface)' }}
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle menu"
            >
              <span className="material-symbols-outlined text-[22px]">
                {mobileOpen ? 'close' : 'menu'}
              </span>
            </button>
          </div>
        </div>

        {/* Thin gold rule under header */}
        <div
          className="h-px w-full"
          style={{ background: 'var(--color-outline-variant)' }}
        />
      </div>

      {/* Mobile drawer */}
      {mobileOpen && <MobileNav onClose={() => setMobileOpen(false)} />}
    </header>
  )
}
