import { AuthProvider } from '@/contexts/auth-provider'
import { AdminAuthGuard } from '@/components/admin/admin-auth-guard'
import { AdminLayoutShell } from './layout-shell'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <AdminAuthGuard>
        <AdminLayoutShell>{children}</AdminLayoutShell>
      </AdminAuthGuard>
    </AuthProvider>
  )
}
