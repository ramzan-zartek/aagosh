'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAuth } from '@/hooks/use-auth'

const NAV_ITEMS = [
  { href: '/admin-panel/dashboard', label: 'Dashboard', icon: '📊' },
  { href: '/admin-panel/users', label: 'Users', icon: '👥' },
  { href: '/admin-panel/vendors', label: 'Vendors', icon: '🏪' },
  { href: '/admin-panel/listings', label: 'Listings', icon: '📋' },
  { href: '/admin-panel/categories', label: 'Categories', icon: '🏷️' },
  { href: '/admin-panel/leads', label: 'Leads', icon: '📩' },
  { href: '/admin-panel/banners', label: 'Banners', icon: '🖼️' },
  { href: '/admin-panel/cities', label: 'Cities', icon: '🏙️' },
]

export function AdminSidebar() {
  const pathname = usePathname()
  const { user, logout } = useAuth()

  return (
    <aside className="w-64 bg-gray-900 text-gray-300 min-h-screen flex flex-col">
      <div className="p-4 border-b border-gray-700">
        <Link href="/admin-panel/dashboard" className="text-xl font-bold text-white">EZvenues</Link>
        <p className="text-xs text-gray-500 mt-1">Admin Panel</p>
      </div>
      <nav className="flex-1 p-3 space-y-1">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname.startsWith(item.href)
          return (
            <Link key={item.href} href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition ${isActive ? 'bg-gray-700 text-white' : 'hover:bg-gray-800 hover:text-white'}`}>
              <span>{item.icon}</span>
              {item.label}
            </Link>
          )
        })}
      </nav>
      <div className="p-4 border-t border-gray-700">
        <p className="text-sm text-gray-400 truncate">{user?.name || user?.email}</p>
        <button onClick={() => logout()} className="text-sm text-gray-500 hover:text-gray-300 mt-1">Logout</button>
      </div>
    </aside>
  )
}
