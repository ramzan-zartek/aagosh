'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAuth } from '@/hooks/use-auth'

const NAV_ITEMS = [
  { href: '/vendor/dashboard', label: 'Dashboard', icon: 'dashboard' },
  { href: '/vendor/listings', label: 'My Listings', icon: 'list_alt' },
  { href: '/vendor/leads', label: 'Lead Inbox', icon: 'inbox' },
  { href: '/vendor/profile', label: 'Profile', icon: 'person' },
]

const BOTTOM_NAV = [
  { href: '#', label: 'Help Center', icon: 'help_outline' },
  { href: '#', label: 'Settings', icon: 'settings' },
]

export function VendorSidebar() {
  const pathname = usePathname()
  const { user, logout } = useAuth()

  return (
    <aside className="h-screen w-64 fixed left-0 top-0 overflow-y-auto bg-stone-100 flex flex-col border-r border-stone-200/50 z-50">
      {/* Branding */}
      <div className="px-6 py-8">
        <Link href="/vendor/dashboard" className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 bg-[var(--color-primary-container)] flex items-center justify-center rounded-sm">
            <span className="font-headline italic text-xl text-[var(--color-primary)] font-bold">
              A
            </span>
          </div>
          <div>
            <h2 className="font-headline text-lg text-amber-700">Vendor Portal</h2>
            <p className="text-[10px] uppercase tracking-widest text-stone-500">
              Managing Elegance
            </p>
          </div>
        </Link>

        {/* Main Navigation */}
        <nav className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const isActive = pathname.startsWith(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-4 py-3 flex items-center gap-3 transition-all duration-200 rounded-r-full ${
                  isActive
                    ? 'text-amber-700 font-semibold bg-stone-200/50'
                    : 'text-stone-500 hover:text-amber-600 hover:bg-stone-200'
                }`}
              >
                <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
                <span className="text-sm">{item.label}</span>
              </Link>
            )
          })}
        </nav>
      </div>

      {/* Bottom Section */}
      <div className="mt-auto px-6 py-8 border-t border-stone-200/30">
        <nav className="space-y-1 mb-6">
          {BOTTOM_NAV.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="text-stone-500 hover:text-amber-600 px-4 py-2 flex items-center gap-3 text-sm transition-colors"
            >
              <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
              <span>{item.label}</span>
            </a>
          ))}
        </nav>

        {/* User info + logout */}
        {user && (
          <div className="mb-4 px-1">
            <p className="text-xs text-stone-500 truncate">{user.name || user.email}</p>
            <button
              onClick={() => logout()}
              className="text-[10px] uppercase tracking-widest text-stone-400 hover:text-amber-600 transition-colors mt-1"
            >
              Sign Out
            </button>
          </div>
        )}

        <button className="w-full py-3 bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-primary-container)] text-white rounded-sm text-xs tracking-widest uppercase hover:shadow-lg transition-all">
          View Storefront
        </button>
      </div>
    </aside>
  )
}
