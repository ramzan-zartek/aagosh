'use client'

import Link from 'next/link'
import { useAuth } from '@/hooks/use-auth'
import { LocationSelector } from './location-selector'

const navLinks = [
  { label: 'VENUES', href: '/in/en/venues' },
  { label: 'VENDORS', href: '/in/en/vendors' },
  { label: 'CONCIERGE', href: '/in/en/concierge' },
  { label: 'ABOUT US', href: '/in/en/about' },
]

export function MobileNav({ onClose }: { onClose: () => void }) {
  const { user, logout } = useAuth()

  return (
    <div
      className="md:hidden"
      style={{
        background: 'var(--color-surface)',
        borderTop: '1px solid var(--color-outline-variant)',
      }}
    >
      <div className="max-w-[1280px] mx-auto px-6 py-5 space-y-1">

        {/* Location */}
        <div className="py-3" style={{ borderBottom: '1px solid var(--color-outline-variant)' }}>
          <LocationSelector />
        </div>

        {/* Nav links */}
        {navLinks.map(({ label, href }) => (
          <Link
            key={label}
            href={href}
            className="flex items-center py-3 text-[0.7rem] font-semibold tracking-[0.18em] uppercase transition-colors duration-200"
            style={{
              color: 'var(--color-on-surface-variant)',
              borderBottom: '1px solid var(--color-outline-variant)',
            }}
            onClick={onClose}
            onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--color-primary)')}
            onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--color-on-surface-variant)')}
          >
            {label}
          </Link>
        ))}

        {/* Auth section */}
        <div className="pt-4 space-y-3">
          {user ? (
            <>
              <p
                className="text-sm font-medium"
                style={{ color: 'var(--color-on-surface)' }}
              >
                {user.name || user.phone}
              </p>
              <button
                onClick={() => { logout(); onClose() }}
                className="text-[0.7rem] font-semibold tracking-[0.15em] uppercase transition-colors duration-200"
                style={{ color: 'var(--color-on-surface-variant)' }}
                onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--color-primary)')}
                onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--color-on-surface-variant)')}
              >
                LOG OUT
              </button>
            </>
          ) : (
            <button
              onClick={() => {
                window.dispatchEvent(new CustomEvent('open-login-modal'))
                onClose()
              }}
              className="text-[0.7rem] font-semibold tracking-[0.18em] uppercase transition-colors duration-200 block py-2"
              style={{ color: 'var(--color-on-surface-variant)' }}
              onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--color-primary)')}
              onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--color-on-surface-variant)')}
            >
              LOG IN
            </button>
          )}

          {/* Enquire CTA */}
          <Link
            href="/in/en/enquire"
            className="btn-gold inline-flex items-center justify-center w-full rounded-none py-3 text-[0.65rem] tracking-[0.18em]"
            onClick={onClose}
          >
            ENQUIRE NOW
          </Link>
        </div>
      </div>
    </div>
  )
}
