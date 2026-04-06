'use client'

import Link from 'next/link'
import { useAuth } from '@/hooks/use-auth'

export function MobileNav({ onClose }: { onClose: () => void }) {
  const { user, logout } = useAuth()

  return (
    <div className="md:hidden border-t border-gray-200 bg-white">
      <div className="px-4 py-3 space-y-2">
        <Link href="/in/en/venues" className="block py-2 text-gray-600 hover:text-gray-900" onClick={onClose}>Venues</Link>
        <Link href="/in/en/vendors" className="block py-2 text-gray-600 hover:text-gray-900" onClick={onClose}>Vendors</Link>
        <div className="border-t border-gray-100 pt-2">
          {user ? (
            <>
              <span className="block py-2 text-sm text-gray-600">{user.name || user.phone}</span>
              <button onClick={() => { logout(); onClose() }} className="block py-2 text-sm text-gray-500">Logout</button>
            </>
          ) : (
            <button
              onClick={() => { window.dispatchEvent(new CustomEvent('open-login-modal')); onClose() }}
              className="block w-full py-2 text-center bg-[var(--color-primary)] text-white rounded-lg text-sm"
            >
              Login
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
