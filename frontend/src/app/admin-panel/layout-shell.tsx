'use client'

import { usePathname } from 'next/navigation'
import { AdminSidebar } from '@/components/admin/admin-sidebar'
import { useAuth } from '@/hooks/use-auth'

export function AdminLayoutShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const { user } = useAuth()

  if (pathname === '/admin-panel/login') return <>{children}</>

  return (
    <div className="flex min-h-screen" style={{ background: 'var(--color-surface)' }}>
      <AdminSidebar />

      {/* Main Canvas — offset by sidebar width */}
      <main className="ml-64 min-h-screen flex flex-col flex-1">
        {/* Topbar */}
        <header className="sticky top-0 z-40 backdrop-blur-md flex justify-between items-center w-full px-8 py-4"
          style={{
            background: 'rgba(252,249,248,0.85)',
            borderBottom: '1px solid var(--color-outline-variant)',
            boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
          }}>
          <div className="flex items-center gap-8">
            <h1 className="font-headline text-2xl italic" style={{ color: 'var(--color-primary)' }}>
              Aagosh
            </h1>
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-sm"
                style={{ color: 'var(--color-outline)', fontSize: '18px' }}>
                search
              </span>
              <input
                type="text"
                placeholder="Search the platform..."
                className="rounded-full pl-10 pr-4 py-2 text-sm w-64 focus:outline-none"
                style={{
                  background: 'var(--color-surface-container-low)',
                  border: '1.5px solid var(--color-outline-variant)',
                  color: 'var(--color-on-surface)',
                }}
                onFocus={(e) => (e.target.style.borderColor = 'var(--color-primary)')}
                onBlur={(e) => (e.target.style.borderColor = 'var(--color-outline-variant)')}
              />
            </div>
          </div>

          <div className="flex items-center gap-5">
            <div className="flex items-center gap-3" style={{ color: 'var(--color-on-surface-variant)' }}>
              <button className="transition-colors hover:text-amber-700">
                <span className="material-symbols-outlined" style={{ fontSize: '22px' }}>notifications</span>
              </button>
              <button className="transition-colors hover:text-amber-700">
                <span className="material-symbols-outlined" style={{ fontSize: '22px' }}>settings</span>
              </button>
            </div>

            {/* Admin badge */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-sm"
              style={{ background: 'rgba(119,90,25,0.08)', border: '1px solid rgba(119,90,25,0.15)' }}>
              <span className="material-symbols-outlined text-[var(--color-primary)]" style={{ fontSize: '16px' }}>
                admin_panel_settings
              </span>
              <span className="text-xs font-medium text-[var(--color-primary)] tracking-wide">
                {user?.name || 'Admin'}
              </span>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-auto">
          {children}
        </div>

        {/* Footer */}
        <footer className="w-full py-5 mt-auto"
          style={{ background: 'var(--color-surface-container-low)', borderTop: '1px solid var(--color-outline-variant)' }}>
          <div className="flex justify-between items-center px-8">
            <p className="text-[10px] uppercase tracking-widest" style={{ color: 'var(--color-outline)' }}>
              © 2024 Aagosh — Administrative System
            </p>
            <p className="text-[10px] uppercase tracking-widest" style={{ color: 'var(--color-outline)' }}>
              Restricted Access
            </p>
          </div>
        </footer>
      </main>
    </div>
  )
}
