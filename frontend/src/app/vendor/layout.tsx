import { AuthProvider } from '@/contexts/auth-provider'
import { VendorAuthGuard } from '@/components/vendor/vendor-auth-guard'
import { VendorLayoutShell } from './layout-shell'

export default function VendorLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <VendorAuthGuard>
        <VendorLayoutShell>{children}</VendorLayoutShell>
      </VendorAuthGuard>
    </AuthProvider>
  )
}
