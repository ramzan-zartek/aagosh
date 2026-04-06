# Admin Panel Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a custom admin panel where administrators manage users, vendors, listings, leads, categories, banners, and cities with full CRUD, approval workflows, and a dashboard overview.

**Architecture:** Separate route group at `/admin-panel/` with its own sidebar layout and admin auth guard. Reuses the existing AuthProvider — admins authenticate with email/password via the existing vendor login endpoint (backend validates role). Client-side rendering with SWR for all data operations.

**Tech Stack:** Next.js 16, React 19, TypeScript, Tailwind CSS 4, SWR, Axios

---

## File Structure

```
frontend/src/
├── app/
│   └── admin-panel/
│       ├── layout.tsx                          # Admin shell (sidebar + auth guard)
│       ├── layout-shell.tsx                    # Client wrapper for sidebar logic
│       ├── login/
│       │   └── page.tsx                        # Admin email/password login
│       ├── dashboard/
│       │   └── page.tsx                        # Stats + recent activity
│       ├── users/
│       │   └── page.tsx                        # User list
│       ├── vendors/
│       │   └── page.tsx                        # Vendor accounts (approve/reject)
│       ├── listings/
│       │   ├── page.tsx                        # All listings (venues + vendors)
│       │   └── [id]/
│       │       └── edit/
│       │           └── page.tsx                # Edit listing
│       ├── categories/
│       │   └── page.tsx                        # Category + subcategory CRUD
│       ├── leads/
│       │   └── page.tsx                        # Lead tracking
│       ├── banners/
│       │   └── page.tsx                        # Banner CRUD
│       └── cities/
│           └── page.tsx                        # City CRUD
├── components/
│   └── admin/
│       ├── admin-sidebar.tsx                   # Sidebar navigation
│       ├── admin-auth-guard.tsx                # Redirects non-admin users
│       ├── data-table.tsx                      # Reusable table component
│       ├── confirm-modal.tsx                   # Confirmation dialog
│       └── reject-modal.tsx                    # Rejection with reason
├── services/
│   └── api/
│       └── admin-service.ts                    # All admin API calls
└── types/
    └── admin.ts                                # Admin-specific types
```

---

## Task 1: Admin Types & API Services

**Files:**
- Create: `frontend/src/types/admin.ts`
- Create: `frontend/src/services/api/admin-service.ts`

- [ ] **Step 1: Create admin types**

`frontend/src/types/admin.ts`:

```typescript
export interface AdminStats {
  users: { total: number }
  vendors: { total: number; pending: number }
  venues: { total: number; published: number; pending: number }
  vendor_listings: { total: number; published: number; pending: number }
  leads: { total: number; today: number; this_week: number; this_month: number; concierge_pending: number }
}

export interface AdminUser {
  id: number
  email: string | null
  phone: string | null
  name: string
  role: string
  is_approved: boolean
  created_at: string
  last_login: string | null
}

export interface AdminVendorAccount {
  id: number
  email: string | null
  phone: string | null
  name: string
  role: string
  is_approved: boolean
  is_active: boolean
  created_at: string
  last_login: string | null
}

export interface AdminListing {
  id: number
  user: number
  title: string
  slug: string
  description: string
  category: number
  subcategory: number | null
  city: number
  address: string
  phone: string
  whatsapp: string
  email: string
  budget_min: string | null
  budget_max: string | null
  rating: string
  status: 'draft' | 'pending' | 'published' | 'rejected'
  rejection_reason: string
  is_featured: boolean
  view_count: number
  images: { id: number; image: string; is_primary: boolean; order: number }[]
  // Venue-specific
  capacity?: number | null
  rooms_available?: number | null
  amenities?: string[]
  // Vendor-specific
  services_offered?: string[]
  is_verified?: boolean
  created_at: string
  updated_at: string
}

export interface AdminLead {
  id: number
  user_name: string
  user_phone: string
  user_email: string | null
  venue_title: string | null
  vendor_title: string | null
  method: 'call' | 'whatsapp' | 'concierge'
  status: 'new' | 'in_progress' | 'closed'
  requirements: string
  event_date: string | null
  guest_count: number | null
  notes: string
  created_at: string
  updated_at: string
}

export interface AdminBanner {
  id: number
  title: string
  image: string
  link: string
  order: number
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface AdminCity {
  id: number
  name: string
  slug: string
  is_active: boolean
  order: number
}

export interface AdminCategory {
  id: number
  name: string
  slug: string
  type: 'venue' | 'vendor'
  icon: string | null
  order: number
  is_active: boolean
  subcategories: AdminSubCategory[]
}

export interface AdminSubCategory {
  id: number
  name: string
  slug: string
  order: number
  is_active: boolean
  category?: number
}
```

- [ ] **Step 2: Create admin service**

`frontend/src/services/api/admin-service.ts`:

```typescript
import apiClient from './axios-client'
import type { PaginatedResponse } from '@/types'
import type {
  AdminStats, AdminUser, AdminVendorAccount, AdminListing,
  AdminLead, AdminBanner, AdminCity, AdminCategory, AdminSubCategory,
} from '@/types/admin'

export const adminService = {
  // Dashboard
  getStats: () =>
    apiClient.get<AdminStats>('/admin/dashboard/stats/'),

  // Users
  listUsers: (params?: { search?: string; page?: number }) =>
    apiClient.get<PaginatedResponse<AdminUser>>('/users/', { params }),

  // Vendor accounts
  listVendorAccounts: (params?: { is_approved?: boolean; is_active?: boolean; search?: string; page?: number }) =>
    apiClient.get<PaginatedResponse<AdminVendorAccount>>('/admin/vendor-accounts/', { params }),

  approveVendor: (id: number) =>
    apiClient.post<AdminVendorAccount>(`/admin/vendor-accounts/${id}/approve/`),

  rejectVendor: (id: number) =>
    apiClient.post<AdminVendorAccount>(`/admin/vendor-accounts/${id}/reject/`),

  // Venues (admin)
  listVenues: (params?: { status?: string; category?: string; city?: string; search?: string; page?: number }) =>
    apiClient.get<PaginatedResponse<AdminListing>>('/admin/venues/', { params }),

  getVenue: (id: number) =>
    apiClient.get<AdminListing>(`/admin/venues/${id}/`),

  updateVenue: (id: number, data: Partial<AdminListing>) =>
    apiClient.patch<AdminListing>(`/admin/venues/${id}/`, data),

  approveVenue: (id: number) =>
    apiClient.post<AdminListing>(`/admin/venues/${id}/approve/`),

  rejectVenue: (id: number, reason: string) =>
    apiClient.post<AdminListing>(`/admin/venues/${id}/reject/`, { reason }),

  // Vendor listings (admin)
  listVendorListings: (params?: { status?: string; category?: string; city?: string; search?: string; page?: number }) =>
    apiClient.get<PaginatedResponse<AdminListing>>('/admin/vendors/', { params }),

  getVendorListing: (id: number) =>
    apiClient.get<AdminListing>(`/admin/vendors/${id}/`),

  updateVendorListing: (id: number, data: Partial<AdminListing>) =>
    apiClient.patch<AdminListing>(`/admin/vendors/${id}/`, data),

  approveVendorListing: (id: number) =>
    apiClient.post<AdminListing>(`/admin/vendors/${id}/approve/`),

  rejectVendorListing: (id: number, reason: string) =>
    apiClient.post<AdminListing>(`/admin/vendors/${id}/reject/`, { reason }),

  // Leads
  listLeads: (params?: { method?: string; status?: string; search?: string; page?: number }) =>
    apiClient.get<PaginatedResponse<AdminLead>>('/admin/leads/', { params }),

  getLead: (id: number) =>
    apiClient.get<AdminLead>(`/admin/leads/${id}/`),

  updateLead: (id: number, data: { status?: string; notes?: string }) =>
    apiClient.patch<AdminLead>(`/admin/leads/${id}/`, data),

  // Banners
  listBanners: () =>
    apiClient.get<AdminBanner[]>('/admin/banners/'),

  createBanner: (data: FormData) =>
    apiClient.post<AdminBanner>('/admin/banners/', data, { headers: { 'Content-Type': 'multipart/form-data' } }),

  updateBanner: (id: number, data: Partial<AdminBanner>) =>
    apiClient.patch<AdminBanner>(`/admin/banners/${id}/`, data),

  deleteBanner: (id: number) =>
    apiClient.delete(`/admin/banners/${id}/`),

  // Cities
  listCities: () =>
    apiClient.get<AdminCity[]>('/cities/'),

  createCity: (data: { name: string; slug: string; is_active?: boolean; order?: number }) =>
    apiClient.post<AdminCity>('/cities/', data),

  updateCity: (slug: string, data: Partial<AdminCity>) =>
    apiClient.patch<AdminCity>(`/cities/${slug}/`, data),

  deleteCity: (slug: string) =>
    apiClient.delete(`/cities/${slug}/`),

  // Categories
  listCategories: (type?: 'venue' | 'vendor') =>
    apiClient.get<AdminCategory[]>('/categories/', { params: type ? { type } : undefined }),

  createCategory: (data: { name: string; slug: string; type: string; order?: number; is_active?: boolean }) =>
    apiClient.post<AdminCategory>('/categories/', data),

  updateCategory: (slug: string, data: Partial<AdminCategory>) =>
    apiClient.patch<AdminCategory>(`/categories/${slug}/`, data),

  deleteCategory: (slug: string) =>
    apiClient.delete(`/categories/${slug}/`),

  // Subcategories
  createSubCategory: (data: { category: number; name: string; slug: string; order?: number; is_active?: boolean }) =>
    apiClient.post<AdminSubCategory>('/subcategories/', data),

  updateSubCategory: (id: number, data: Partial<AdminSubCategory>) =>
    apiClient.patch<AdminSubCategory>(`/subcategories/${id}/`, data),

  deleteSubCategory: (id: number) =>
    apiClient.delete(`/subcategories/${id}/`),
}
```

- [ ] **Step 3: Verify build**

```bash
cd C:/Projects/Zartek/Aagosh/frontend
npm run build
```

- [ ] **Step 4: Commit**

```bash
cd C:/Projects/Zartek/Aagosh
git add frontend/src/types/admin.ts frontend/src/services/api/admin-service.ts
git commit -m "feat: add admin panel types and API service"
```

---

## Task 2: Admin Auth, Layout & Dashboard

**Files:**
- Create: `frontend/src/components/admin/admin-auth-guard.tsx`
- Create: `frontend/src/components/admin/admin-sidebar.tsx`
- Create: `frontend/src/app/admin-panel/layout.tsx`
- Create: `frontend/src/app/admin-panel/layout-shell.tsx`
- Create: `frontend/src/app/admin-panel/login/page.tsx`
- Create: `frontend/src/app/admin-panel/dashboard/page.tsx`

- [ ] **Step 1: Create AdminAuthGuard**

`frontend/src/components/admin/admin-auth-guard.tsx`:

```tsx
'use client'

import { useAuth } from '@/hooks/use-auth'
import { useRouter, usePathname } from 'next/navigation'
import { useEffect } from 'react'

export function AdminAuthGuard({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated } = useAuth()
  const router = useRouter()
  const pathname = usePathname()
  const isLoginPage = pathname === '/admin-panel/login'

  useEffect(() => {
    if (isLoginPage) return
    if (!isAuthenticated) { router.replace('/admin-panel/login'); return }
    if (user?.role !== 'admin') { router.replace('/admin-panel/login') }
  }, [isAuthenticated, user, isLoginPage, router])

  if (isLoginPage) return <>{children}</>
  if (!isAuthenticated || user?.role !== 'admin') return null

  return <>{children}</>
}
```

- [ ] **Step 2: Create AdminSidebar**

`frontend/src/components/admin/admin-sidebar.tsx`:

```tsx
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
```

- [ ] **Step 3: Create layout shell and layout**

`frontend/src/app/admin-panel/layout-shell.tsx`:

```tsx
'use client'

import { usePathname } from 'next/navigation'
import { AdminSidebar } from '@/components/admin/admin-sidebar'

export function AdminLayoutShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  if (pathname === '/admin-panel/login') return <>{children}</>

  return (
    <div className="flex min-h-screen">
      <AdminSidebar />
      <main className="flex-1 bg-gray-50 p-6 overflow-auto">{children}</main>
    </div>
  )
}
```

`frontend/src/app/admin-panel/layout.tsx`:

```tsx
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
```

- [ ] **Step 4: Create admin login page**

`frontend/src/app/admin-panel/login/page.tsx`:

```tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/use-auth'
import apiClient from '@/services/api/axios-client'
import type { User, AuthTokens } from '@/types'

export default function AdminLoginPage() {
  const { login, isAuthenticated, user } = useAuth()
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (isAuthenticated && user?.role === 'admin') {
    router.replace('/admin-panel/dashboard')
    return null
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const { data } = await apiClient.post<{ user: User; tokens: AuthTokens }>('/auth/vendor/login/', { email, password })
      if (data.user.role !== 'admin') {
        setError('Access denied. Admin account required.')
        setLoading(false)
        return
      }
      login(data.user, data.tokens)
      router.replace('/admin-panel/dashboard')
    } catch {
      setError('Invalid credentials')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900 px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-white">EZvenues</h1>
          <p className="text-gray-400 mt-1">Admin Panel</p>
        </div>
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-lg font-semibold mb-4">Admin Login</h2>
          {error && <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg">{error}</div>}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900" />
            </div>
            <button type="submit" disabled={loading}
              className="w-full py-2.5 bg-gray-900 text-white rounded-lg hover:bg-gray-800 disabled:opacity-50 transition font-medium">
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 5: Create dashboard page**

`frontend/src/app/admin-panel/dashboard/page.tsx`:

```tsx
'use client'

import useSWR from 'swr'
import { adminService } from '@/services/api/admin-service'

export default function AdminDashboardPage() {
  const { data: stats } = useSWR('admin-stats', () =>
    adminService.getStats().then((r) => r.data)
  )

  const cards = [
    { label: 'Total Users', value: stats?.users.total ?? '—', icon: '👥' },
    { label: 'Total Vendors', value: stats?.vendors.total ?? '—', icon: '🏪', sub: `${stats?.vendors.pending ?? 0} pending` },
    { label: 'Venues', value: stats?.venues.total ?? '—', icon: '🏛️', sub: `${stats?.venues.pending ?? 0} pending` },
    { label: 'Vendor Listings', value: stats?.vendor_listings.total ?? '—', icon: '📋', sub: `${stats?.vendor_listings.pending ?? 0} pending` },
    { label: 'Leads Today', value: stats?.leads.today ?? '—', icon: '📩' },
    { label: 'Leads This Week', value: stats?.leads.this_week ?? '—', icon: '📅' },
    { label: 'Leads This Month', value: stats?.leads.this_month ?? '—', icon: '📆' },
    { label: 'Concierge Pending', value: stats?.leads.concierge_pending ?? '—', icon: '🎯' },
  ]

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Dashboard</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => (
          <div key={card.label} className="bg-white rounded-xl border border-gray-200 p-5">
            <div className="flex items-center gap-3">
              <span className="text-2xl">{card.icon}</span>
              <div>
                <p className="text-2xl font-bold">{card.value}</p>
                <p className="text-sm text-gray-500">{card.label}</p>
                {'sub' in card && card.sub && <p className="text-xs text-orange-500 mt-0.5">{card.sub}</p>}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
```

- [ ] **Step 6: Commit**

```bash
cd C:/Projects/Zartek/Aagosh
git add frontend/src/
git commit -m "feat: add admin panel auth, layout, sidebar, and dashboard"
```

---

## Task 3: Shared Admin Components

**Files:**
- Create: `frontend/src/components/admin/data-table.tsx`
- Create: `frontend/src/components/admin/confirm-modal.tsx`
- Create: `frontend/src/components/admin/reject-modal.tsx`

- [ ] **Step 1: Create DataTable**

`frontend/src/components/admin/data-table.tsx`:

```tsx
'use client'

import { useRouter, useSearchParams, usePathname } from 'next/navigation'

interface Column<T> {
  key: string
  label: string
  render?: (item: T) => React.ReactNode
}

interface DataTableProps<T> {
  columns: Column<T>[]
  data: T[]
  totalCount: number
  pageSize?: number
  onRowClick?: (item: T) => void
  loading?: boolean
}

export function DataTable<T extends { id: number }>({
  columns, data, totalCount, pageSize = 20, onRowClick, loading,
}: DataTableProps<T>) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const currentPage = Number(searchParams.get('page') || 1)
  const totalPages = Math.ceil(totalCount / pageSize)

  const goToPage = (page: number) => {
    const params = new URLSearchParams(searchParams.toString())
    if (page > 1) params.set('page', String(page))
    else params.delete('page')
    router.push(`${pathname}?${params.toString()}`)
  }

  if (loading) return <p className="text-gray-500 py-8 text-center">Loading...</p>

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              {columns.map((col) => (
                <th key={col.key} className="text-left px-4 py-3 font-medium text-gray-600">{col.label}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {data.length === 0 ? (
              <tr><td colSpan={columns.length} className="px-4 py-8 text-center text-gray-500">No data found</td></tr>
            ) : (
              data.map((item) => (
                <tr key={item.id} onClick={() => onRowClick?.(item)}
                  className={`hover:bg-gray-50 ${onRowClick ? 'cursor-pointer' : ''}`}>
                  {columns.map((col) => (
                    <td key={col.key} className="px-4 py-3">
                      {col.render ? col.render(item) : (item as Record<string, unknown>)[col.key] as React.ReactNode}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {totalPages > 1 && (
        <div className="flex items-center justify-between px-4 py-3 border-t">
          <span className="text-sm text-gray-500">{totalCount} total</span>
          <div className="flex gap-2">
            <button onClick={() => goToPage(currentPage - 1)} disabled={currentPage <= 1}
              className="px-3 py-1 border rounded text-sm disabled:opacity-30">Prev</button>
            <span className="px-3 py-1 text-sm text-gray-600">{currentPage}/{totalPages}</span>
            <button onClick={() => goToPage(currentPage + 1)} disabled={currentPage >= totalPages}
              className="px-3 py-1 border rounded text-sm disabled:opacity-30">Next</button>
          </div>
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 2: Create ConfirmModal**

`frontend/src/components/admin/confirm-modal.tsx`:

```tsx
'use client'

interface ConfirmModalProps {
  isOpen: boolean
  title: string
  message: string
  confirmLabel?: string
  onConfirm: () => void
  onCancel: () => void
  loading?: boolean
  variant?: 'danger' | 'primary'
}

export function ConfirmModal({ isOpen, title, message, confirmLabel = 'Confirm', onConfirm, onCancel, loading, variant = 'primary' }: ConfirmModalProps) {
  if (!isOpen) return null

  const btnClass = variant === 'danger'
    ? 'bg-red-600 hover:bg-red-700'
    : 'bg-[var(--color-primary)] hover:bg-[var(--color-primary-light)]'

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onCancel} />
      <div className="relative bg-white rounded-xl p-6 w-full max-w-sm mx-4 shadow-xl">
        <h3 className="text-lg font-bold">{title}</h3>
        <p className="text-sm text-gray-500 mt-2">{message}</p>
        <div className="flex justify-end gap-3 mt-6">
          <button onClick={onCancel} className="px-4 py-2 border border-gray-300 rounded-lg text-sm">Cancel</button>
          <button onClick={onConfirm} disabled={loading}
            className={`px-4 py-2 text-white rounded-lg text-sm disabled:opacity-50 transition ${btnClass}`}>
            {loading ? '...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Create RejectModal**

`frontend/src/components/admin/reject-modal.tsx`:

```tsx
'use client'

import { useState } from 'react'

interface RejectModalProps {
  isOpen: boolean
  title: string
  onReject: (reason: string) => void
  onCancel: () => void
  loading?: boolean
}

export function RejectModal({ isOpen, title, onReject, onCancel, loading }: RejectModalProps) {
  const [reason, setReason] = useState('')

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onCancel} />
      <div className="relative bg-white rounded-xl p-6 w-full max-w-sm mx-4 shadow-xl">
        <h3 className="text-lg font-bold">{title}</h3>
        <textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={3}
          placeholder="Reason for rejection..." required
          className="w-full mt-3 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-400" />
        <div className="flex justify-end gap-3 mt-4">
          <button onClick={onCancel} className="px-4 py-2 border border-gray-300 rounded-lg text-sm">Cancel</button>
          <button onClick={() => { if (reason.trim()) onReject(reason) }} disabled={loading || !reason.trim()}
            className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm hover:bg-red-700 disabled:opacity-50 transition">
            {loading ? '...' : 'Reject'}
          </button>
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Commit**

```bash
cd C:/Projects/Zartek/Aagosh
git add frontend/src/components/admin/
git commit -m "feat: add shared admin components (data table, confirm/reject modals)"
```

---

## Task 4: User & Vendor Management Pages

**Files:**
- Create: `frontend/src/app/admin-panel/users/page.tsx`
- Create: `frontend/src/app/admin-panel/vendors/page.tsx`

- [ ] **Step 1: Create users page**

`frontend/src/app/admin-panel/users/page.tsx`:

```tsx
'use client'

import { useState } from 'react'
import useSWR from 'swr'
import { adminService } from '@/services/api/admin-service'
import { DataTable } from '@/components/admin/data-table'
import type { AdminUser } from '@/types/admin'

export default function AdminUsersPage() {
  const [search, setSearch] = useState('')
  const { data, isLoading } = useSWR(['admin-users', search], () =>
    adminService.listUsers({ search: search || undefined }).then((r) => r.data)
  )

  const columns = [
    { key: 'name', label: 'Name', render: (u: AdminUser) => u.name || '—' },
    { key: 'phone', label: 'Phone', render: (u: AdminUser) => u.phone || '—' },
    { key: 'email', label: 'Email', render: (u: AdminUser) => u.email || '—' },
    { key: 'created_at', label: 'Registered', render: (u: AdminUser) => new Date(u.created_at).toLocaleDateString('en-IN') },
    { key: 'last_login', label: 'Last Login', render: (u: AdminUser) => u.last_login ? new Date(u.last_login).toLocaleDateString('en-IN') : 'Never' },
  ]

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Users</h1>
      <div className="mb-4">
        <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, phone, or email..."
          className="px-4 py-2 border border-gray-300 rounded-lg text-sm w-80 focus:outline-none focus:ring-2 focus:ring-gray-400" />
      </div>
      <DataTable columns={columns} data={data?.results || []} totalCount={data?.count || 0} loading={isLoading} />
    </div>
  )
}
```

- [ ] **Step 2: Create vendors page**

`frontend/src/app/admin-panel/vendors/page.tsx`:

```tsx
'use client'

import { useState } from 'react'
import useSWR, { mutate } from 'swr'
import { adminService } from '@/services/api/admin-service'
import { DataTable } from '@/components/admin/data-table'
import { ConfirmModal } from '@/components/admin/confirm-modal'
import type { AdminVendorAccount } from '@/types/admin'

export default function AdminVendorsPage() {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<string>('')
  const [actionTarget, setActionTarget] = useState<AdminVendorAccount | null>(null)
  const [actionType, setActionType] = useState<'approve' | 'reject' | null>(null)
  const [loading, setLoading] = useState(false)

  const params = {
    search: search || undefined,
    is_approved: filter === 'approved' ? true : filter === 'pending' ? false : undefined,
  }
  const { data, isLoading } = useSWR(['admin-vendors', search, filter], () =>
    adminService.listVendorAccounts(params).then((r) => r.data)
  )

  const handleAction = async () => {
    if (!actionTarget || !actionType) return
    setLoading(true)
    try {
      if (actionType === 'approve') await adminService.approveVendor(actionTarget.id)
      else await adminService.rejectVendor(actionTarget.id)
      mutate(['admin-vendors', search, filter])
    } catch {}
    setLoading(false)
    setActionTarget(null)
    setActionType(null)
  }

  const columns = [
    { key: 'name', label: 'Name', render: (v: AdminVendorAccount) => v.name || '—' },
    { key: 'email', label: 'Email', render: (v: AdminVendorAccount) => v.email || '—' },
    { key: 'phone', label: 'Phone', render: (v: AdminVendorAccount) => v.phone || '—' },
    { key: 'is_approved', label: 'Status', render: (v: AdminVendorAccount) => (
      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${v.is_approved ? 'bg-green-50 text-green-700' : 'bg-yellow-50 text-yellow-700'}`}>
        {v.is_approved ? 'Approved' : 'Pending'}
      </span>
    )},
    { key: 'created_at', label: 'Registered', render: (v: AdminVendorAccount) => new Date(v.created_at).toLocaleDateString('en-IN') },
    { key: 'actions', label: 'Actions', render: (v: AdminVendorAccount) => (
      <div className="flex gap-2">
        {!v.is_approved && (
          <button onClick={(e) => { e.stopPropagation(); setActionTarget(v); setActionType('approve') }}
            className="text-green-600 hover:underline text-xs">Approve</button>
        )}
        {v.is_approved && (
          <button onClick={(e) => { e.stopPropagation(); setActionTarget(v); setActionType('reject') }}
            className="text-red-600 hover:underline text-xs">Reject</button>
        )}
      </div>
    )},
  ]

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Vendor Accounts</h1>
      <div className="flex gap-3 mb-4">
        <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
          placeholder="Search vendors..." className="px-4 py-2 border rounded-lg text-sm w-64" />
        <select value={filter} onChange={(e) => setFilter(e.target.value)} className="px-3 py-2 border rounded-lg text-sm">
          <option value="">All</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
        </select>
      </div>
      <DataTable columns={columns} data={data?.results || []} totalCount={data?.count || 0} loading={isLoading} />

      <ConfirmModal
        isOpen={!!actionTarget && !!actionType}
        title={actionType === 'approve' ? 'Approve Vendor' : 'Reject Vendor'}
        message={`Are you sure you want to ${actionType} ${actionTarget?.name || 'this vendor'}?`}
        confirmLabel={actionType === 'approve' ? 'Approve' : 'Reject'}
        variant={actionType === 'reject' ? 'danger' : 'primary'}
        onConfirm={handleAction}
        onCancel={() => { setActionTarget(null); setActionType(null) }}
        loading={loading}
      />
    </div>
  )
}
```

- [ ] **Step 3: Commit**

```bash
cd C:/Projects/Zartek/Aagosh
git add frontend/src/app/admin-panel/users/ frontend/src/app/admin-panel/vendors/
git commit -m "feat: add admin user and vendor management pages"
```

---

## Task 5: Listing Management

**Files:**
- Create: `frontend/src/app/admin-panel/listings/page.tsx`
- Create: `frontend/src/app/admin-panel/listings/[id]/edit/page.tsx`

- [ ] **Step 1: Create listings page**

`frontend/src/app/admin-panel/listings/page.tsx`:

```tsx
'use client'

import { useState } from 'react'
import Link from 'next/link'
import useSWR, { mutate } from 'swr'
import { adminService } from '@/services/api/admin-service'
import { DataTable } from '@/components/admin/data-table'
import { ConfirmModal } from '@/components/admin/confirm-modal'
import { RejectModal } from '@/components/admin/reject-modal'
import type { AdminListing } from '@/types/admin'

const STATUS_STYLES: Record<string, string> = {
  draft: 'bg-gray-100 text-gray-700',
  pending: 'bg-yellow-50 text-yellow-700',
  published: 'bg-green-50 text-green-700',
  rejected: 'bg-red-50 text-red-700',
}

export default function AdminListingsPage() {
  const [tab, setTab] = useState<'venues' | 'vendors'>('venues')
  const [statusFilter, setStatusFilter] = useState('')
  const [search, setSearch] = useState('')
  const [approveTarget, setApproveTarget] = useState<AdminListing | null>(null)
  const [rejectTarget, setRejectTarget] = useState<AdminListing | null>(null)
  const [loading, setLoading] = useState(false)

  const swrKey = ['admin-listings', tab, statusFilter, search]
  const fetcher = tab === 'venues' ? adminService.listVenues : adminService.listVendorListings
  const { data, isLoading } = useSWR(swrKey, () =>
    fetcher({ status: statusFilter || undefined, search: search || undefined }).then((r) => r.data)
  )

  const handleApprove = async () => {
    if (!approveTarget) return
    setLoading(true)
    try {
      if (tab === 'venues') await adminService.approveVenue(approveTarget.id)
      else await adminService.approveVendorListing(approveTarget.id)
      mutate(swrKey)
    } catch {}
    setLoading(false)
    setApproveTarget(null)
  }

  const handleReject = async (reason: string) => {
    if (!rejectTarget) return
    setLoading(true)
    try {
      if (tab === 'venues') await adminService.rejectVenue(rejectTarget.id, reason)
      else await adminService.rejectVendorListing(rejectTarget.id, reason)
      mutate(swrKey)
    } catch {}
    setLoading(false)
    setRejectTarget(null)
  }

  const columns = [
    { key: 'title', label: 'Title', render: (l: AdminListing) => (
      <div>
        <p className="font-medium">{l.title}</p>
        {l.rejection_reason && <p className="text-xs text-red-500 mt-0.5">{l.rejection_reason}</p>}
      </div>
    )},
    { key: 'status', label: 'Status', render: (l: AdminListing) => (
      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_STYLES[l.status]}`}>
        {l.status.charAt(0).toUpperCase() + l.status.slice(1)}
      </span>
    )},
    { key: 'view_count', label: 'Views' },
    { key: 'created_at', label: 'Created', render: (l: AdminListing) => new Date(l.created_at).toLocaleDateString('en-IN') },
    { key: 'actions', label: 'Actions', render: (l: AdminListing) => (
      <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
        <Link href={`/admin-panel/listings/${l.id}/edit?type=${tab === 'venues' ? 'venue' : 'vendor'}`}
          className="text-blue-600 hover:underline text-xs">Edit</Link>
        {l.status === 'pending' && (
          <>
            <button onClick={() => setApproveTarget(l)} className="text-green-600 hover:underline text-xs">Approve</button>
            <button onClick={() => setRejectTarget(l)} className="text-red-600 hover:underline text-xs">Reject</button>
          </>
        )}
      </div>
    )},
  ]

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Listings</h1>
      <div className="flex gap-1 mb-4 bg-gray-100 rounded-lg p-1 w-fit">
        <button onClick={() => setTab('venues')} className={`px-4 py-1.5 rounded-md text-sm transition ${tab === 'venues' ? 'bg-white shadow-sm font-medium' : 'text-gray-600'}`}>Venues</button>
        <button onClick={() => setTab('vendors')} className={`px-4 py-1.5 rounded-md text-sm transition ${tab === 'vendors' ? 'bg-white shadow-sm font-medium' : 'text-gray-600'}`}>Vendors</button>
      </div>
      <div className="flex gap-3 mb-4">
        <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search..." className="px-4 py-2 border rounded-lg text-sm w-64" />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-3 py-2 border rounded-lg text-sm">
          <option value="">All Status</option>
          <option value="pending">Pending</option>
          <option value="published">Published</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>
      <DataTable columns={columns} data={data?.results || []} totalCount={data?.count || 0} loading={isLoading} />

      <ConfirmModal isOpen={!!approveTarget} title="Approve Listing" message={`Approve "${approveTarget?.title}"?`}
        confirmLabel="Approve" onConfirm={handleApprove} onCancel={() => setApproveTarget(null)} loading={loading} />
      <RejectModal isOpen={!!rejectTarget} title={`Reject "${rejectTarget?.title}"`}
        onReject={handleReject} onCancel={() => setRejectTarget(null)} loading={loading} />
    </div>
  )
}
```

- [ ] **Step 2: Create edit listing page**

`frontend/src/app/admin-panel/listings/[id]/edit/page.tsx`:

```tsx
'use client'

import { use, useState } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import useSWR from 'swr'
import { adminService } from '@/services/api/admin-service'
import type { AdminListing } from '@/types/admin'

export default function AdminEditListingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const searchParams = useSearchParams()
  const router = useRouter()
  const listingType = (searchParams.get('type') as 'venue' | 'vendor') || 'venue'
  const listingId = Number(id)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const { data: listing, isLoading } = useSWR(`admin-listing-${listingType}-${listingId}`, () => {
    if (listingType === 'venue') return adminService.getVenue(listingId).then((r) => r.data)
    return adminService.getVendorListing(listingId).then((r) => r.data)
  })

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState('')
  const [isFeatured, setIsFeatured] = useState(false)

  if (isLoading) return <p className="text-gray-500 py-8">Loading...</p>
  if (!listing) return <p className="text-gray-500 py-8">Not found</p>

  if (!title && listing.title) {
    setTitle(listing.title)
    setDescription(listing.description)
    setStatus(listing.status)
    setIsFeatured(listing.is_featured)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      const data: Partial<AdminListing> = { title, description, status: status as AdminListing['status'], is_featured: isFeatured }
      if (listingType === 'venue') await adminService.updateVenue(listingId, data)
      else await adminService.updateVendorListing(listingId, data)
      router.push('/admin-panel/listings')
    } catch {
      setError('Failed to save')
    }
    setSaving(false)
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Edit Listing</h1>
      {error && <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg">{error}</div>}
      <form onSubmit={handleSave} className="max-w-2xl space-y-4">
        <div className="bg-white rounded-xl border p-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4} className="w-full px-3 py-2 border rounded-lg text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm">
                <option value="draft">Draft</option>
                <option value="pending">Pending</option>
                <option value="published">Published</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} className="rounded" />
                Featured
              </label>
            </div>
          </div>
        </div>
        <div className="flex gap-3">
          <button type="submit" disabled={saving} className="px-6 py-2.5 bg-gray-900 text-white rounded-lg text-sm disabled:opacity-50">
            {saving ? 'Saving...' : 'Save'}
          </button>
          <button type="button" onClick={() => router.back()} className="px-6 py-2.5 border rounded-lg text-sm">Cancel</button>
        </div>
      </form>
    </div>
  )
}
```

- [ ] **Step 3: Commit**

```bash
cd C:/Projects/Zartek/Aagosh
git add frontend/src/app/admin-panel/listings/
git commit -m "feat: add admin listing management with approve/reject and edit"
```

---

## Task 6: Category Management

**Files:**
- Create: `frontend/src/app/admin-panel/categories/page.tsx`

- [ ] **Step 1: Create categories page**

`frontend/src/app/admin-panel/categories/page.tsx`:

```tsx
'use client'

import { useState } from 'react'
import useSWR, { mutate } from 'swr'
import { adminService } from '@/services/api/admin-service'
import type { AdminCategory, AdminSubCategory } from '@/types/admin'

export default function AdminCategoriesPage() {
  const [typeFilter, setTypeFilter] = useState<'venue' | 'vendor'>('venue')
  const [showAdd, setShowAdd] = useState(false)
  const [newName, setNewName] = useState('')
  const [newSlug, setNewSlug] = useState('')
  const [addSubFor, setAddSubFor] = useState<number | null>(null)
  const [subName, setSubName] = useState('')
  const [subSlug, setSubSlug] = useState('')
  const [loading, setLoading] = useState(false)

  const swrKey = ['admin-categories', typeFilter]
  const { data: categories, isLoading } = useSWR(swrKey, () =>
    adminService.listCategories(typeFilter).then((r) => r.data)
  )

  const handleAddCategory = async () => {
    if (!newName.trim()) return
    setLoading(true)
    try {
      const slug = newSlug || newName.toLowerCase().replace(/[^a-z0-9]+/g, '-')
      await adminService.createCategory({ name: newName, slug, type: typeFilter })
      mutate(swrKey)
      setNewName(''); setNewSlug(''); setShowAdd(false)
    } catch {}
    setLoading(false)
  }

  const handleAddSubCategory = async (categoryId: number) => {
    if (!subName.trim()) return
    setLoading(true)
    try {
      const slug = subSlug || subName.toLowerCase().replace(/[^a-z0-9]+/g, '-')
      await adminService.createSubCategory({ category: categoryId, name: subName, slug })
      mutate(swrKey)
      setSubName(''); setSubSlug(''); setAddSubFor(null)
    } catch {}
    setLoading(false)
  }

  const handleDeleteCategory = async (slug: string) => {
    if (!confirm('Delete this category?')) return
    try { await adminService.deleteCategory(slug); mutate(swrKey) } catch {}
  }

  const handleDeleteSubCategory = async (id: number) => {
    if (!confirm('Delete this subcategory?')) return
    try { await adminService.deleteSubCategory(id); mutate(swrKey) } catch {}
  }

  const handleToggleActive = async (cat: AdminCategory) => {
    try { await adminService.updateCategory(cat.slug, { is_active: !cat.is_active }); mutate(swrKey) } catch {}
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Categories</h1>
        <button onClick={() => setShowAdd(!showAdd)} className="px-4 py-2 bg-gray-900 text-white rounded-lg text-sm">+ Add Category</button>
      </div>

      <div className="flex gap-1 mb-4 bg-gray-100 rounded-lg p-1 w-fit">
        <button onClick={() => setTypeFilter('venue')} className={`px-4 py-1.5 rounded-md text-sm transition ${typeFilter === 'venue' ? 'bg-white shadow-sm font-medium' : 'text-gray-600'}`}>Venue</button>
        <button onClick={() => setTypeFilter('vendor')} className={`px-4 py-1.5 rounded-md text-sm transition ${typeFilter === 'vendor' ? 'bg-white shadow-sm font-medium' : 'text-gray-600'}`}>Vendor</button>
      </div>

      {showAdd && (
        <div className="mb-4 bg-white rounded-xl border p-4 flex gap-3 items-end">
          <div className="flex-1">
            <label className="block text-xs text-gray-500 mb-1">Name</label>
            <input type="text" value={newName} onChange={(e) => { setNewName(e.target.value); setNewSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-')) }}
              className="w-full px-3 py-2 border rounded-lg text-sm" placeholder="Category name" />
          </div>
          <div className="flex-1">
            <label className="block text-xs text-gray-500 mb-1">Slug</label>
            <input type="text" value={newSlug} onChange={(e) => setNewSlug(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg text-sm" />
          </div>
          <button onClick={handleAddCategory} disabled={loading} className="px-4 py-2 bg-gray-900 text-white rounded-lg text-sm whitespace-nowrap">Add</button>
        </div>
      )}

      {isLoading ? <p className="text-gray-500 py-8 text-center">Loading...</p> : (
        <div className="space-y-3">
          {categories?.map((cat: AdminCategory) => (
            <div key={cat.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 bg-gray-50">
                <div className="flex items-center gap-3">
                  <span className="font-medium">{cat.name}</span>
                  <span className="text-xs text-gray-400">/{cat.slug}</span>
                  <span className={`px-2 py-0.5 rounded-full text-xs ${cat.is_active ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                    {cat.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => handleToggleActive(cat)} className="text-xs text-blue-600 hover:underline">
                    {cat.is_active ? 'Deactivate' : 'Activate'}
                  </button>
                  <button onClick={() => setAddSubFor(addSubFor === cat.id ? null : cat.id)} className="text-xs text-gray-600 hover:underline">+ Sub</button>
                  <button onClick={() => handleDeleteCategory(cat.slug)} className="text-xs text-red-600 hover:underline">Delete</button>
                </div>
              </div>

              {addSubFor === cat.id && (
                <div className="px-4 py-3 bg-blue-50 flex gap-3 items-end">
                  <input type="text" value={subName} onChange={(e) => { setSubName(e.target.value); setSubSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-')) }}
                    placeholder="Sub-category name" className="flex-1 px-3 py-1.5 border rounded text-sm" />
                  <input type="text" value={subSlug} onChange={(e) => setSubSlug(e.target.value)} placeholder="slug" className="flex-1 px-3 py-1.5 border rounded text-sm" />
                  <button onClick={() => handleAddSubCategory(cat.id)} disabled={loading} className="px-3 py-1.5 bg-gray-900 text-white rounded text-sm">Add</button>
                </div>
              )}

              {cat.subcategories.length > 0 && (
                <div className="divide-y divide-gray-100">
                  {cat.subcategories.map((sub: AdminSubCategory) => (
                    <div key={sub.id} className="flex items-center justify-between px-4 py-2 pl-8">
                      <div className="flex items-center gap-2">
                        <span className="text-sm">{sub.name}</span>
                        <span className="text-xs text-gray-400">/{sub.slug}</span>
                      </div>
                      <button onClick={() => handleDeleteSubCategory(sub.id)} className="text-xs text-red-600 hover:underline">Delete</button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
cd C:/Projects/Zartek/Aagosh
git add frontend/src/app/admin-panel/categories/
git commit -m "feat: add admin category and subcategory management"
```

---

## Task 7: Lead Tracking

**Files:**
- Create: `frontend/src/app/admin-panel/leads/page.tsx`

- [ ] **Step 1: Create leads page**

`frontend/src/app/admin-panel/leads/page.tsx`:

```tsx
'use client'

import { useState } from 'react'
import useSWR, { mutate } from 'swr'
import { adminService } from '@/services/api/admin-service'
import { DataTable } from '@/components/admin/data-table'
import type { AdminLead } from '@/types/admin'

const METHOD_LABELS: Record<string, string> = { call: '📞 Call', whatsapp: '💬 WhatsApp', concierge: '🎯 Concierge' }
const STATUS_STYLES: Record<string, string> = { new: 'bg-blue-50 text-blue-700', in_progress: 'bg-yellow-50 text-yellow-700', closed: 'bg-gray-100 text-gray-600' }

export default function AdminLeadsPage() {
  const [methodFilter, setMethodFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [search, setSearch] = useState('')
  const [selectedLead, setSelectedLead] = useState<AdminLead | null>(null)
  const [notes, setNotes] = useState('')
  const [newStatus, setNewStatus] = useState('')
  const [saving, setSaving] = useState(false)

  const swrKey = ['admin-leads', methodFilter, statusFilter, search]
  const { data, isLoading } = useSWR(swrKey, () =>
    adminService.listLeads({ method: methodFilter || undefined, status: statusFilter || undefined, search: search || undefined }).then((r) => r.data)
  )

  const handleSelectLead = async (lead: AdminLead) => {
    try {
      const { data: detail } = await adminService.getLead(lead.id)
      setSelectedLead(detail)
      setNotes(detail.notes || '')
      setNewStatus(detail.status)
    } catch {}
  }

  const handleUpdateLead = async () => {
    if (!selectedLead) return
    setSaving(true)
    try {
      await adminService.updateLead(selectedLead.id, { status: newStatus, notes })
      mutate(swrKey)
      setSelectedLead(null)
    } catch {}
    setSaving(false)
  }

  const columns = [
    { key: 'user_name', label: 'User', render: (l: AdminLead) => (
      <div><p className="font-medium">{l.user_name || 'Unknown'}</p><p className="text-xs text-gray-500">{l.user_phone}</p></div>
    )},
    { key: 'target', label: 'Listing', render: (l: AdminLead) => l.venue_title || l.vendor_title || '—' },
    { key: 'method', label: 'Method', render: (l: AdminLead) => METHOD_LABELS[l.method] || l.method },
    { key: 'status', label: 'Status', render: (l: AdminLead) => (
      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_STYLES[l.status] || ''}`}>{l.status.replace('_', ' ')}</span>
    )},
    { key: 'created_at', label: 'Date', render: (l: AdminLead) => new Date(l.created_at).toLocaleDateString('en-IN') },
  ]

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Leads</h1>
      <div className="flex gap-3 mb-4">
        <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or phone..." className="px-4 py-2 border rounded-lg text-sm w-64" />
        <select value={methodFilter} onChange={(e) => setMethodFilter(e.target.value)} className="px-3 py-2 border rounded-lg text-sm">
          <option value="">All Methods</option>
          <option value="call">Call</option>
          <option value="whatsapp">WhatsApp</option>
          <option value="concierge">Concierge</option>
        </select>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-3 py-2 border rounded-lg text-sm">
          <option value="">All Status</option>
          <option value="new">New</option>
          <option value="in_progress">In Progress</option>
          <option value="closed">Closed</option>
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <DataTable columns={columns} data={data?.results || []} totalCount={data?.count || 0} loading={isLoading} onRowClick={handleSelectLead} />
        </div>
        <div className="bg-white rounded-xl border p-5">
          {selectedLead ? (
            <div className="space-y-3">
              <h3 className="font-semibold">Lead Details</h3>
              <div className="text-sm space-y-2">
                <p><span className="text-gray-500">Name:</span> {selectedLead.user_name || 'N/A'}</p>
                <p><span className="text-gray-500">Phone:</span> {selectedLead.user_phone}</p>
                {selectedLead.user_email && <p><span className="text-gray-500">Email:</span> {selectedLead.user_email}</p>}
                <p><span className="text-gray-500">Listing:</span> {selectedLead.venue_title || selectedLead.vendor_title}</p>
                <p><span className="text-gray-500">Method:</span> {METHOD_LABELS[selectedLead.method]}</p>
                {selectedLead.requirements && (
                  <div><p className="text-gray-500">Requirements:</p><p className="mt-1 p-2 bg-gray-50 rounded">{selectedLead.requirements}</p></div>
                )}
                {selectedLead.event_date && <p><span className="text-gray-500">Event Date:</span> {selectedLead.event_date}</p>}
                {selectedLead.guest_count && <p><span className="text-gray-500">Guests:</span> {selectedLead.guest_count}</p>}
              </div>
              <div className="border-t pt-3 mt-3">
                <label className="block text-sm font-medium mb-1">Status</label>
                <select value={newStatus} onChange={(e) => setNewStatus(e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm mb-3">
                  <option value="new">New</option>
                  <option value="in_progress">In Progress</option>
                  <option value="closed">Closed</option>
                </select>
                <label className="block text-sm font-medium mb-1">Notes</label>
                <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} className="w-full px-3 py-2 border rounded-lg text-sm mb-3" />
                <button onClick={handleUpdateLead} disabled={saving} className="w-full py-2 bg-gray-900 text-white rounded-lg text-sm disabled:opacity-50">
                  {saving ? 'Saving...' : 'Update Lead'}
                </button>
              </div>
            </div>
          ) : (
            <p className="text-gray-400 text-sm text-center py-8">Select a lead to view details</p>
          )}
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
cd C:/Projects/Zartek/Aagosh
git add frontend/src/app/admin-panel/leads/
git commit -m "feat: add admin lead tracking with status updates and notes"
```

---

## Task 8: Banner & City Management

**Files:**
- Create: `frontend/src/app/admin-panel/banners/page.tsx`
- Create: `frontend/src/app/admin-panel/cities/page.tsx`

- [ ] **Step 1: Create banners page**

`frontend/src/app/admin-panel/banners/page.tsx`:

```tsx
'use client'

import { useState, useRef } from 'react'
import Image from 'next/image'
import useSWR, { mutate } from 'swr'
import { adminService } from '@/services/api/admin-service'
import type { AdminBanner } from '@/types/admin'

export default function AdminBannersPage() {
  const [showAdd, setShowAdd] = useState(false)
  const [title, setTitle] = useState('')
  const [link, setLink] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const swrKey = 'admin-banners'
  const { data: banners, isLoading } = useSWR(swrKey, () =>
    adminService.listBanners().then((r) => r.data)
  )

  const handleAdd = async () => {
    if (!title || !file) return
    setLoading(true)
    try {
      const formData = new FormData()
      formData.append('title', title)
      formData.append('link', link)
      formData.append('image', file)
      formData.append('order', String(banners?.length || 0))
      await adminService.createBanner(formData)
      mutate(swrKey)
      setTitle(''); setLink(''); setFile(null); setShowAdd(false)
    } catch {}
    setLoading(false)
  }

  const handleToggle = async (banner: AdminBanner) => {
    try { await adminService.updateBanner(banner.id, { is_active: !banner.is_active }); mutate(swrKey) } catch {}
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this banner?')) return
    try { await adminService.deleteBanner(id); mutate(swrKey) } catch {}
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Banners</h1>
        <button onClick={() => setShowAdd(!showAdd)} className="px-4 py-2 bg-gray-900 text-white rounded-lg text-sm">+ Add Banner</button>
      </div>

      {showAdd && (
        <div className="mb-4 bg-white rounded-xl border p-5 space-y-3">
          <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Banner title" className="w-full px-3 py-2 border rounded-lg text-sm" />
          <input type="url" value={link} onChange={(e) => setLink(e.target.value)} placeholder="Link URL (optional)" className="w-full px-3 py-2 border rounded-lg text-sm" />
          <div>
            <input ref={fileRef} type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] || null)} className="text-sm" />
          </div>
          <button onClick={handleAdd} disabled={loading || !title || !file} className="px-4 py-2 bg-gray-900 text-white rounded-lg text-sm disabled:opacity-50">
            {loading ? 'Uploading...' : 'Add Banner'}
          </button>
        </div>
      )}

      {isLoading ? <p className="text-gray-500 py-8 text-center">Loading...</p> : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {banners?.map((banner: AdminBanner) => (
            <div key={banner.id} className="bg-white rounded-xl border overflow-hidden">
              <div className="relative aspect-[3/1] bg-gray-100">
                <Image src={banner.image} alt={banner.title} fill unoptimized className="object-cover" />
              </div>
              <div className="p-4 flex items-center justify-between">
                <div>
                  <p className="font-medium text-sm">{banner.title}</p>
                  {banner.link && <p className="text-xs text-gray-500 truncate max-w-[200px]">{banner.link}</p>}
                </div>
                <div className="flex gap-2">
                  <button onClick={() => handleToggle(banner)}
                    className={`text-xs px-2 py-1 rounded ${banner.is_active ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                    {banner.is_active ? 'Active' : 'Inactive'}
                  </button>
                  <button onClick={() => handleDelete(banner.id)} className="text-xs text-red-600 hover:underline">Delete</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 2: Create cities page**

`frontend/src/app/admin-panel/cities/page.tsx`:

```tsx
'use client'

import { useState } from 'react'
import useSWR, { mutate } from 'swr'
import { adminService } from '@/services/api/admin-service'
import type { AdminCity } from '@/types/admin'

export default function AdminCitiesPage() {
  const [showAdd, setShowAdd] = useState(false)
  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [loading, setLoading] = useState(false)

  const swrKey = 'admin-cities'
  const { data: cities, isLoading } = useSWR(swrKey, () =>
    adminService.listCities().then((r) => r.data)
  )

  const handleAdd = async () => {
    if (!name.trim()) return
    setLoading(true)
    try {
      const citySlug = slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
      await adminService.createCity({ name, slug: citySlug })
      mutate(swrKey)
      setName(''); setSlug(''); setShowAdd(false)
    } catch {}
    setLoading(false)
  }

  const handleToggle = async (city: AdminCity) => {
    try { await adminService.updateCity(city.slug, { is_active: !city.is_active }); mutate(swrKey) } catch {}
  }

  const handleDelete = async (citySlug: string) => {
    if (!confirm('Delete this city?')) return
    try { await adminService.deleteCity(citySlug); mutate(swrKey) } catch {}
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Cities</h1>
        <button onClick={() => setShowAdd(!showAdd)} className="px-4 py-2 bg-gray-900 text-white rounded-lg text-sm">+ Add City</button>
      </div>

      {showAdd && (
        <div className="mb-4 bg-white rounded-xl border p-4 flex gap-3 items-end">
          <div className="flex-1">
            <label className="block text-xs text-gray-500 mb-1">Name</label>
            <input type="text" value={name} onChange={(e) => { setName(e.target.value); setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-')) }}
              className="w-full px-3 py-2 border rounded-lg text-sm" placeholder="City name" />
          </div>
          <div className="flex-1">
            <label className="block text-xs text-gray-500 mb-1">Slug</label>
            <input type="text" value={slug} onChange={(e) => setSlug(e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm" />
          </div>
          <button onClick={handleAdd} disabled={loading} className="px-4 py-2 bg-gray-900 text-white rounded-lg text-sm">Add</button>
        </div>
      )}

      {isLoading ? <p className="text-gray-500 py-8 text-center">Loading...</p> : (
        <div className="bg-white rounded-xl border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Name</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Slug</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Status</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Order</th>
                <th className="text-right px-4 py-3 font-medium text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {cities?.map((city: AdminCity) => (
                <tr key={city.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{city.name}</td>
                  <td className="px-4 py-3 text-gray-500">{city.slug}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs ${city.is_active ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                      {city.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-500">{city.order}</td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => handleToggle(city)} className="text-xs text-blue-600 hover:underline mr-3">
                      {city.is_active ? 'Deactivate' : 'Activate'}
                    </button>
                    <button onClick={() => handleDelete(city.slug)} className="text-xs text-red-600 hover:underline">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 3: Commit**

```bash
cd C:/Projects/Zartek/Aagosh
git add frontend/src/app/admin-panel/banners/ frontend/src/app/admin-panel/cities/
git commit -m "feat: add admin banner and city management"
```

---

## Task 9: Build Verification

- [ ] **Step 1: Run build and lint**

```bash
cd C:/Projects/Zartek/Aagosh/frontend
npm run build
npm run lint
```

- [ ] **Step 2: Verify all admin routes in build output**

Expected routes:
- `/admin-panel/login`
- `/admin-panel/dashboard`
- `/admin-panel/users`
- `/admin-panel/vendors`
- `/admin-panel/listings`
- `/admin-panel/listings/[id]/edit`
- `/admin-panel/categories`
- `/admin-panel/leads`
- `/admin-panel/banners`
- `/admin-panel/cities`

- [ ] **Step 3: Commit fixes if any**

```bash
cd C:/Projects/Zartek/Aagosh
git add frontend/
git commit -m "fix: resolve admin panel build errors and polish"
```

---

## Route Summary

| Route | Auth | Description |
|-------|------|-------------|
| `/admin-panel/login` | Public | Admin email/password login |
| `/admin-panel/dashboard` | Admin | Stats overview (users, vendors, venues, leads) |
| `/admin-panel/users` | Admin | User list with search |
| `/admin-panel/vendors` | Admin | Vendor accounts: approve/reject |
| `/admin-panel/listings` | Admin | All listings: approve/reject/edit, tabbed venues+vendors |
| `/admin-panel/listings/[id]/edit` | Admin | Edit listing (title, description, status, featured) |
| `/admin-panel/categories` | Admin | Category + subcategory CRUD, tabbed venue/vendor |
| `/admin-panel/leads` | Admin | Lead tracking with status updates, notes, filters |
| `/admin-panel/banners` | Admin | Banner CRUD with image upload |
| `/admin-panel/cities` | Admin | City CRUD with active/inactive toggle |
