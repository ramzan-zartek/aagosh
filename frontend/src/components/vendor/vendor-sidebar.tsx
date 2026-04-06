'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAuth } from '@/hooks/use-auth'

const NAV_ITEMS = [
  { href: '/vendor/dashboard', label: 'Dashboard', icon: '📊' },
  { href: '/vendor/listings', label: 'My Listings', icon: '📋' },
  { href: '/vendor/leads', label: 'Leads', icon: '📩' },
  { href: '/vendor/profile', label: 'Profile', icon: '👤' },
]

export function VendorSidebar() {
  const pathname = usePathname()
  const { user, logout } = useAuth()

  return (
    <aside className="w-64 bg-white border-r border-gray-200 min-h-screen flex flex-col">
      <div className="p-4 border-b border-gray-200">
        <Link href="/vendor/dashboard" className="text-xl font-bold text-[var(--color-primary)]">EZvenues</Link>
        <p className="text-xs text-gray-500 mt-1">Vendor Portal</p>
      </div>
      <nav className="flex-1 p-3 space-y-1">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname.startsWith(item.href)
          return (
            <Link key={item.href} href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition ${isActive ? 'bg-[var(--color-primary)] text-white' : 'text-gray-700 hover:bg-gray-100'}`}>
              <span>{item.icon}</span>
              {item.label}
            </Link>
          )
        })}
      </nav>
      <div className="p-4 border-t border-gray-200">
        <p className="text-sm text-gray-600 truncate">{user?.name || user?.email}</p>
        <button onClick={() => logout()} className="text-sm text-gray-500 hover:text-gray-700 mt-1">Logout</button>
      </div>
    </aside>
  )
}
