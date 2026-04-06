'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAuth } from '@/hooks/use-auth'

const NAV_ITEMS = [
  { href: '/admin-panel/dashboard', label: 'Dashboard', icon: 'dashboard' },
  { href: '/admin-panel/leads', label: 'Leads', icon: 'inbox' },
  { href: '/admin-panel/listings?tab=venues', label: 'Venues', icon: 'location_city', match: '/admin-panel/listings' },
  { href: '/admin-panel/vendors', label: 'Vendors', icon: 'storefront' },
  { href: '/admin-panel/listings?tab=vendors', label: 'Listings', icon: 'list_alt', match: '/admin-panel/listings' },
  { href: '/admin-panel/categories', label: 'Categories', icon: 'category' },
  { href: '/admin-panel/banners', label: 'Banners', icon: 'image' },
  { href: '/admin-panel/cities', label: 'Cities', icon: 'map' },
]

const BOTTOM_NAV = [
  { href: '/admin-panel/users', label: 'Users', icon: 'group' },
]

export function AdminSidebar() {
  const pathname = usePathname()
  const { user, logout } = useAuth()

  const isActive = (item: { href: string; match?: string }) => {
    const checkPath = item.match || item.href.split('?')[0]
    return pathname.startsWith(checkPath)
  }

  return (
    <aside className="h-screen w-64 fixed left-0 top-0 overflow-y-auto flex flex-col z-50"
      style={{ background: 'var(--color-surface)', borderRight: '1px solid var(--color-outline-variant)' }}>

      {/* Branding */}
      <div className="px-6 py-8">
        <Link href="/admin-panel/dashboard" className="flex items-center gap-3 mb-10">
          <div className="w-10 h-10 flex items-center justify-center rounded-sm flex-shrink-0"
            style={{ background: 'rgba(119,90,25,0.1)', border: '1px solid rgba(119,90,25,0.2)' }}>
            <span className="font-headline italic text-xl font-bold" style={{ color: 'var(--color-primary)' }}>
              A
            </span>
          </div>
          <div>
            <h2 className="font-headline text-base" style={{ color: 'var(--color-primary)' }}>Aagosh</h2>
            <p className="text-[10px] uppercase tracking-widest" style={{ color: 'var(--color-on-surface-variant)' }}>
              Administrative Portal
            </p>
          </div>
        </Link>

        {/* Section label */}
        <p className="text-[9px] uppercase tracking-[0.2em] mb-3 px-4"
          style={{ color: 'var(--color-outline)' }}>
          Management
        </p>

        {/* Main Navigation */}
        <nav className="space-y-0.5">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item)
            return (
              <Link
                key={item.href}
                href={item.href}
                className="px-4 py-2.5 flex items-center gap-3 transition-all duration-200 rounded-sm group"
                style={active ? {
                  background: 'rgba(119,90,25,0.08)',
                  borderLeft: '2px solid var(--color-primary)',
                  color: 'var(--color-primary)',
                } : {
                  color: 'var(--color-on-surface-variant)',
                  borderLeft: '2px solid transparent',
                }}
              >
                <span className="material-symbols-outlined text-[18px]"
                  style={{ color: active ? 'var(--color-primary)' : 'var(--color-outline)' }}>
                  {item.icon}
                </span>
                <span className={`text-sm ${active ? 'font-medium' : ''}`}>{item.label}</span>
              </Link>
            )
          })}
        </nav>
      </div>

      {/* Bottom Section */}
      <div className="mt-auto px-6 py-6" style={{ borderTop: '1px solid var(--color-outline-variant)' }}>
        {/* Bottom nav items */}
        <nav className="space-y-0.5 mb-6">
          {BOTTOM_NAV.map((item) => {
            const active = pathname.startsWith(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                className="px-4 py-2.5 flex items-center gap-3 transition-all duration-200 rounded-sm"
                style={active ? {
                  background: 'rgba(119,90,25,0.08)',
                  borderLeft: '2px solid var(--color-primary)',
                  color: 'var(--color-primary)',
                } : {
                  color: 'var(--color-on-surface-variant)',
                  borderLeft: '2px solid transparent',
                }}
              >
                <span className="material-symbols-outlined text-[18px]"
                  style={{ color: active ? 'var(--color-primary)' : 'var(--color-outline)' }}>
                  {item.icon}
                </span>
                <span className="text-sm">{item.label}</span>
              </Link>
            )
          })}
        </nav>

        {/* User Info */}
        {user && (
          <div className="px-1">
            <p className="text-xs truncate mb-0.5" style={{ color: 'var(--color-on-surface-variant)' }}>
              {user.name || user.email}
            </p>
            <button
              onClick={() => logout()}
              className="text-[10px] uppercase tracking-widest transition-colors"
              style={{ color: 'var(--color-outline)' }}
              onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--color-primary)')}
              onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--color-outline)')}
            >
              Sign Out
            </button>
          </div>
        )}
      </div>
    </aside>
  )
}
