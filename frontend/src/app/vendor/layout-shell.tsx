'use client'

import { usePathname } from 'next/navigation'
import { VendorSidebar } from '@/components/vendor/vendor-sidebar'

const NO_SIDEBAR_PATHS = ['/vendor/login', '/vendor/register']

export function VendorLayoutShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const showSidebar = !NO_SIDEBAR_PATHS.includes(pathname)

  if (!showSidebar) return <>{children}</>

  return (
    <div className="flex min-h-screen bg-gray-50">
      <VendorSidebar />
      <main className="flex-1 p-6 overflow-auto">{children}</main>
    </div>
  )
}
