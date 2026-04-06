'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { VendorSidebar } from '@/components/vendor/vendor-sidebar'
import { useAuth } from '@/hooks/use-auth'

const NO_SIDEBAR_PATHS = ['/vendor/login', '/vendor/register']

export function VendorLayoutShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const showSidebar = !NO_SIDEBAR_PATHS.includes(pathname)
  const { user } = useAuth()
  const router = useRouter()

  if (!showSidebar) return <>{children}</>

  return (
    <div className="flex min-h-screen bg-[var(--color-surface)]">
      <VendorSidebar />

      {/* Main Canvas — offset by sidebar width */}
      <main className="ml-64 min-h-screen flex flex-col flex-1">
        {/* Topbar */}
        <header className="sticky top-0 z-40 bg-stone-50/80 backdrop-blur-md flex justify-between items-center w-full px-8 py-4 shadow-sm shadow-stone-200/50 border-b border-stone-100">
          <div className="flex items-center gap-8">
            <h1 className="font-headline text-2xl text-amber-700 italic">Aagosh</h1>
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 text-sm">
                search
              </span>
              <input
                type="text"
                placeholder="Search leads or listings..."
                className="bg-[var(--color-surface-container-low)] border-none rounded-full pl-10 pr-4 py-2 text-sm w-64 focus:ring-1 focus:ring-amber-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center gap-6">
            <Link
              href="/vendor/listings/new"
              className="btn-gold flex items-center gap-2 px-4 py-2 text-xs tracking-widest uppercase rounded-sm"
            >
              <span className="material-symbols-outlined text-sm">add</span>
              Add Listing
            </Link>
            <div className="flex items-center gap-4 text-stone-600">
              <button className="hover:text-amber-600 transition-colors">
                <span className="material-symbols-outlined">notifications</span>
              </button>
              <button
                onClick={() => router.push('/vendor/profile')}
                className="hover:text-amber-600 transition-colors"
              >
                <span className="material-symbols-outlined">settings</span>
              </button>
              <div className="h-8 w-8 rounded-full overflow-hidden border border-stone-200 bg-[var(--color-primary-container)] flex items-center justify-center">
                {user?.name ? (
                  <span className="text-xs font-bold text-[var(--color-primary)] uppercase">
                    {user.name.charAt(0)}
                  </span>
                ) : (
                  <span className="material-symbols-outlined text-[var(--color-primary)] text-sm">
                    person
                  </span>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-auto">{children}</div>

        {/* Footer */}
        <footer className="w-full py-6 mt-auto bg-stone-50 border-t border-stone-200/20">
          <div className="flex flex-col md:flex-row justify-between items-center px-8 max-w-7xl mx-auto">
            <p className="text-stone-400 text-xs tracking-widest uppercase">
              © 2024 Aagosh Editorial Marketplace
            </p>
            <div className="flex gap-6 mt-4 md:mt-0">
              <a
                href="#"
                className="text-stone-400 hover:text-amber-600 text-xs tracking-widest uppercase transition-colors"
              >
                Help Center
              </a>
              <a
                href="#"
                className="text-stone-400 hover:text-amber-600 text-xs tracking-widest uppercase transition-colors"
              >
                Vendor Terms
              </a>
              <a
                href="#"
                className="text-stone-400 hover:text-amber-600 text-xs tracking-widest uppercase transition-colors"
              >
                Privacy Policy
              </a>
            </div>
          </div>
        </footer>
      </main>
    </div>
  )
}
