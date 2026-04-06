# Vendor Portal Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the vendor-facing portal where vendors register, manage their listings (with admin approval workflow), view leads, and edit their profile.

**Architecture:** Separate route group at `/vendor/` with its own sidebar layout, no `[country]/[locale]` nesting (not public-facing, no SEO needed). Reuses the existing AuthProvider and JWT token system — vendors authenticate with email/password instead of OTP. Client-side rendering with SWR for data fetching since this is a management UI, not an SEO surface.

**Tech Stack:** Next.js 16, React 19, TypeScript, Tailwind CSS 4, SWR, Axios

---

## File Structure

```
frontend/src/
├── app/
│   └── vendor/
│       ├── layout.tsx                          # Vendor portal shell (sidebar + auth guard)
│       ├── login/
│       │   └── page.tsx                        # Email/password login
│       ├── register/
│       │   └── page.tsx                        # Vendor registration
│       ├── dashboard/
│       │   └── page.tsx                        # Stats overview
│       ├── listings/
│       │   ├── page.tsx                        # All vendor's listings
│       │   ├── new/
│       │   │   └── page.tsx                    # Create new listing
│       │   └── [id]/
│       │       └── edit/
│       │           └── page.tsx                # Edit listing + images
│       ├── leads/
│       │   └── page.tsx                        # Lead inbox
│       └── profile/
│           └── page.tsx                        # Profile + password
├── components/
│   └── vendor/
│       ├── vendor-sidebar.tsx                  # Sidebar navigation
│       ├── vendor-auth-guard.tsx               # Redirects unauthenticated vendors
│       ├── listing-form.tsx                    # Shared create/edit form
│       ├── listing-status-badge.tsx            # Status indicator
│       ├── image-manager.tsx                   # Upload/delete/reorder images
│       └── stats-card.tsx                      # Dashboard stat card
├── services/
│   └── api/
│       ├── vendor-portal-service.ts            # Vendor's own listings CRUD
│       └── vendor-lead-service.ts              # Vendor's leads
├── hooks/
│   └── use-vendor-auth.ts                      # Vendor-specific auth hook
└── types/
    └── vendor-portal.ts                        # Vendor portal specific types
```

---

## Task 1: Vendor Portal Types & API Services

**Files:**
- Create: `frontend/src/types/vendor-portal.ts`
- Create: `frontend/src/services/api/vendor-portal-service.ts`
- Create: `frontend/src/services/api/vendor-lead-service.ts`
- Modify: `frontend/src/services/api/auth-service.ts`

- [ ] **Step 1: Create vendor portal types**

`frontend/src/types/vendor-portal.ts`:

```typescript
import type { VenueListItem, VenueDetail, VendorListItem, VendorDetail, VenueImage, VendorImage } from './index'

export interface VendorStats {
  total_leads: number
  total_views: number
  listings: {
    draft: number
    pending: number
    published: number
    rejected: number
  }
}

export interface VendorListing {
  id: number
  title: string
  slug: string
  description: string
  category: number
  subcategory: number | null
  city: number
  city_name: string
  category_name: string
  subcategory_name: string | null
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
  images: VendorImage[]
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

export interface VendorListingCreate {
  title: string
  slug: string
  description: string
  category: number
  subcategory?: number | null
  city: number
  address: string
  phone: string
  whatsapp: string
  email: string
  budget_min?: number | null
  budget_max?: number | null
  // Venue-specific
  capacity?: number | null
  rooms_available?: number | null
  amenities?: string[]
  // Vendor-specific
  services_offered?: string[]
}

export interface VendorLeadItem {
  id: number
  user_name: string
  user_phone: string
  venue_title: string | null
  vendor_title: string | null
  method: 'call' | 'whatsapp' | 'concierge'
  status: 'new' | 'in_progress' | 'closed'
  created_at: string
}

export interface VendorLeadDetail extends VendorLeadItem {
  user_email: string | null
  requirements: string
  event_date: string | null
  guest_count: number | null
  notes: string
  updated_at: string
}

export interface VendorProfile {
  id: number
  email: string
  name: string
  phone: string | null
}
```

- [ ] **Step 2: Add vendor auth methods to auth service**

Modify `frontend/src/services/api/auth-service.ts` — add these methods to the existing `authService` object:

```typescript
vendorRegister: (email: string, password: string, name: string) =>
  apiClient.post<{ message: string; user: User }>('/auth/vendor/register/', { email, password, name }),

vendorLogin: (email: string, password: string) =>
  apiClient.post<{ user: User; tokens: AuthTokens }>('/auth/vendor/login/', { email, password }),
```

- [ ] **Step 3: Create vendor portal service**

`frontend/src/services/api/vendor-portal-service.ts`:

```typescript
import apiClient from './axios-client'
import type { VendorListing, VendorListingCreate, PaginatedResponse } from '@/types'
import type {} from '@/types/vendor-portal'

export const vendorPortalService = {
  // Vendor's own venue listings
  listVenues: (page?: number) =>
    apiClient.get<PaginatedResponse<VendorListing>>('/vendor/venues/', { params: { page } }),

  getVenue: (id: number) =>
    apiClient.get<VendorListing>(`/vendor/venues/${id}/`),

  createVenue: (data: VendorListingCreate) =>
    apiClient.post<VendorListing>('/vendor/venues/', data),

  updateVenue: (id: number, data: Partial<VendorListingCreate>) =>
    apiClient.patch<VendorListing>(`/vendor/venues/${id}/`, data),

  deleteVenue: (id: number) =>
    apiClient.delete(`/vendor/venues/${id}/`),

  uploadVenueImage: (venueId: number, file: File, isPrimary: boolean = false, order: number = 0) => {
    const formData = new FormData()
    formData.append('image', file)
    formData.append('is_primary', String(isPrimary))
    formData.append('order', String(order))
    return apiClient.post(`/vendor/venues/${venueId}/images/`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },

  deleteVenueImage: (venueId: number, imageId: number) =>
    apiClient.delete(`/vendor/venues/${venueId}/images/${imageId}/`),

  // Vendor's own service listings
  listVendorListings: (page?: number) =>
    apiClient.get<PaginatedResponse<VendorListing>>('/vendor/listings/', { params: { page } }),

  getVendorListing: (id: number) =>
    apiClient.get<VendorListing>(`/vendor/listings/${id}/`),

  createVendorListing: (data: VendorListingCreate) =>
    apiClient.post<VendorListing>('/vendor/listings/', data),

  updateVendorListing: (id: number, data: Partial<VendorListingCreate>) =>
    apiClient.patch<VendorListing>(`/vendor/listings/${id}/`, data),

  deleteVendorListing: (id: number) =>
    apiClient.delete(`/vendor/listings/${id}/`),

  uploadVendorImage: (vendorId: number, file: File, isPrimary: boolean = false, order: number = 0) => {
    const formData = new FormData()
    formData.append('image', file)
    formData.append('is_primary', String(isPrimary))
    formData.append('order', String(order))
    return apiClient.post(`/vendor/listings/${vendorId}/images/`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },

  deleteVendorImage: (vendorId: number, imageId: number) =>
    apiClient.delete(`/vendor/listings/${vendorId}/images/${imageId}/`),
}
```

- [ ] **Step 4: Create vendor lead service**

`frontend/src/services/api/vendor-lead-service.ts`:

```typescript
import apiClient from './axios-client'
import type { PaginatedResponse } from '@/types'
import type { VendorLeadItem, VendorLeadDetail } from '@/types/vendor-portal'

export const vendorLeadService = {
  list: (page?: number) =>
    apiClient.get<PaginatedResponse<VendorLeadItem>>('/vendor/leads/', { params: { page } }),

  get: (id: number) =>
    apiClient.get<VendorLeadDetail>(`/vendor/leads/${id}/`),
}
```

- [ ] **Step 5: Verify build**

```bash
cd C:/Projects/Zartek/Aagosh/frontend
npm run build
```

- [ ] **Step 6: Commit**

```bash
cd C:/Projects/Zartek/Aagosh
git add frontend/src/types/vendor-portal.ts frontend/src/services/api/
git commit -m "feat: add vendor portal types and API services"
```

---

## Task 2: Vendor Auth Pages (Login & Register)

**Files:**
- Create: `frontend/src/app/vendor/login/page.tsx`
- Create: `frontend/src/app/vendor/register/page.tsx`
- Create: `frontend/src/hooks/use-vendor-auth.ts`

- [ ] **Step 1: Create useVendorAuth hook**

`frontend/src/hooks/use-vendor-auth.ts`:

```typescript
'use client'

import { useAuth } from './use-auth'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

export function useVendorAuth({ redirectIfAuth = false } = {}) {
  const auth = useAuth()
  const router = useRouter()

  const isVendor = auth.user?.role === 'vendor'

  useEffect(() => {
    if (redirectIfAuth && auth.isAuthenticated && isVendor) {
      router.replace('/vendor/dashboard')
    }
  }, [redirectIfAuth, auth.isAuthenticated, isVendor, router])

  return { ...auth, isVendor }
}
```

- [ ] **Step 2: Create vendor login page**

`frontend/src/app/vendor/login/page.tsx`:

```tsx
'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { authService } from '@/services/api/auth-service'
import { useAuth } from '@/hooks/use-auth'
import { useVendorAuth } from '@/hooks/use-vendor-auth'

export default function VendorLoginPage() {
  useVendorAuth({ redirectIfAuth: true })
  const { login } = useAuth()
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || !password) return
    setLoading(true)
    setError('')
    try {
      const { data } = await authService.vendorLogin(email, password)
      login(data.user, data.tokens)
      router.replace('/vendor/dashboard')
    } catch (err: any) {
      const msg = err.response?.data?.error || 'Invalid credentials'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-[var(--color-primary)]">EZvenues</h1>
          <p className="text-gray-500 mt-1">Vendor Portal</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold mb-4">Login</h2>

          {error && <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg">{error}</div>}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]" />
            </div>
            <button type="submit" disabled={loading}
              className="w-full py-2.5 bg-[var(--color-primary)] text-white rounded-lg hover:bg-[var(--color-primary-light)] disabled:opacity-50 transition font-medium">
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-4">
            Don&apos;t have an account? <Link href="/vendor/register" className="text-[var(--color-primary)] hover:underline">Register</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Create vendor registration page**

`frontend/src/app/vendor/register/page.tsx`:

```tsx
'use client'

import { useState } from 'react'
import Link from 'next/link'
import { authService } from '@/services/api/auth-service'
import { useVendorAuth } from '@/hooks/use-vendor-auth'

export default function VendorRegisterPage() {
  useVendorAuth({ redirectIfAuth: true })
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name || !email || !password) return
    if (password.length < 8) { setError('Password must be at least 8 characters'); return }
    setLoading(true)
    setError('')
    try {
      await authService.vendorRegister(email, password, name)
      setSuccess(true)
    } catch (err: any) {
      const data = err.response?.data
      const msg = data?.email?.[0] || data?.error || 'Registration failed'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="w-full max-w-sm bg-white rounded-xl shadow-sm border border-gray-200 p-6 text-center">
          <div className="text-4xl mb-3">✓</div>
          <h2 className="text-lg font-bold">Registration Successful</h2>
          <p className="text-sm text-gray-500 mt-2">Your account is pending admin approval. You&apos;ll be able to login once approved.</p>
          <Link href="/vendor/login" className="inline-block mt-4 px-4 py-2 bg-[var(--color-primary)] text-white rounded-lg text-sm">Go to Login</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-[var(--color-primary)]">EZvenues</h1>
          <p className="text-gray-500 mt-1">Vendor Registration</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold mb-4">Create Account</h2>

          {error && <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg">{error}</div>}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Business Name</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]" />
              <p className="text-xs text-gray-400 mt-1">Minimum 8 characters</p>
            </div>
            <button type="submit" disabled={loading}
              className="w-full py-2.5 bg-[var(--color-primary)] text-white rounded-lg hover:bg-[var(--color-primary-light)] disabled:opacity-50 transition font-medium">
              {loading ? 'Registering...' : 'Register'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-4">
            Already have an account? <Link href="/vendor/login" className="text-[var(--color-primary)] hover:underline">Login</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Verify build**

```bash
cd C:/Projects/Zartek/Aagosh/frontend
npm run build
```

- [ ] **Step 5: Commit**

```bash
cd C:/Projects/Zartek/Aagosh
git add frontend/src/
git commit -m "feat: add vendor login and registration pages"
```

---

## Task 3: Vendor Portal Layout & Navigation

**Files:**
- Create: `frontend/src/app/vendor/layout.tsx`
- Create: `frontend/src/components/vendor/vendor-sidebar.tsx`
- Create: `frontend/src/components/vendor/vendor-auth-guard.tsx`

- [ ] **Step 1: Create VendorAuthGuard**

`frontend/src/components/vendor/vendor-auth-guard.tsx`:

```tsx
'use client'

import { useAuth } from '@/hooks/use-auth'
import { useRouter, usePathname } from 'next/navigation'
import { useEffect } from 'react'

const PUBLIC_PATHS = ['/vendor/login', '/vendor/register']

export function VendorAuthGuard({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated } = useAuth()
  const router = useRouter()
  const pathname = usePathname()

  const isPublicPath = PUBLIC_PATHS.includes(pathname)

  useEffect(() => {
    if (isPublicPath) return
    if (!isAuthenticated) {
      router.replace('/vendor/login')
      return
    }
    if (user?.role !== 'vendor') {
      router.replace('/vendor/login')
    }
  }, [isAuthenticated, user, isPublicPath, router])

  if (isPublicPath) return <>{children}</>
  if (!isAuthenticated || user?.role !== 'vendor') return null

  return <>{children}</>
}
```

- [ ] **Step 2: Create VendorSidebar**

`frontend/src/components/vendor/vendor-sidebar.tsx`:

```tsx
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
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition ${
                isActive ? 'bg-[var(--color-primary)] text-white' : 'text-gray-700 hover:bg-gray-100'
              }`}>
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
```

- [ ] **Step 3: Create vendor layout**

`frontend/src/app/vendor/layout.tsx`:

```tsx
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
```

Create `frontend/src/app/vendor/layout-shell.tsx`:

```tsx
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
```

- [ ] **Step 4: Verify build**

```bash
cd C:/Projects/Zartek/Aagosh/frontend
npm run build
```

- [ ] **Step 5: Commit**

```bash
cd C:/Projects/Zartek/Aagosh
git add frontend/src/
git commit -m "feat: add vendor portal layout with sidebar navigation and auth guard"
```

---

## Task 4: Vendor Dashboard

**Files:**
- Create: `frontend/src/app/vendor/dashboard/page.tsx`
- Create: `frontend/src/components/vendor/stats-card.tsx`

- [ ] **Step 1: Create StatsCard component**

`frontend/src/components/vendor/stats-card.tsx`:

```tsx
interface StatsCardProps {
  label: string
  value: number | string
  icon: string
  subtext?: string
}

export function StatsCard({ label, value, icon, subtext }: StatsCardProps) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <div className="flex items-center gap-3">
        <span className="text-2xl">{icon}</span>
        <div>
          <p className="text-2xl font-bold">{value}</p>
          <p className="text-sm text-gray-500">{label}</p>
          {subtext && <p className="text-xs text-gray-400 mt-0.5">{subtext}</p>}
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Create dashboard page**

`frontend/src/app/vendor/dashboard/page.tsx`:

```tsx
'use client'

import useSWR from 'swr'
import { vendorPortalService } from '@/services/api/vendor-portal-service'
import { vendorLeadService } from '@/services/api/vendor-lead-service'
import { StatsCard } from '@/components/vendor/stats-card'
import { useAuth } from '@/hooks/use-auth'

export default function VendorDashboardPage() {
  const { user } = useAuth()

  const { data: venueListings } = useSWR('vendor-venues', () =>
    vendorPortalService.listVenues().then((r) => r.data)
  )
  const { data: vendorListings } = useSWR('vendor-listings', () =>
    vendorPortalService.listVendorListings().then((r) => r.data)
  )
  const { data: leads } = useSWR('vendor-leads', () =>
    vendorLeadService.list().then((r) => r.data)
  )

  const allListings = [...(venueListings?.results || []), ...(vendorListings?.results || [])]
  const published = allListings.filter((l) => l.status === 'published').length
  const pending = allListings.filter((l) => l.status === 'pending').length
  const totalViews = allListings.reduce((sum, l) => sum + (l.view_count || 0), 0)

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Welcome, {user?.name || 'Vendor'}</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatsCard icon="📋" label="Total Listings" value={allListings.length} />
        <StatsCard icon="✅" label="Published" value={published} />
        <StatsCard icon="⏳" label="Pending Review" value={pending} />
        <StatsCard icon="👀" label="Total Views" value={totalViews} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <StatsCard icon="📩" label="Total Leads" value={leads?.count || 0} />
        <StatsCard icon="🆕" label="New Leads" value={
          leads?.results?.filter((l) => l.status === 'new').length || 0
        } />
      </div>
    </div>
  )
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
git add frontend/src/
git commit -m "feat: add vendor dashboard with stats overview"
```

---

## Task 5: Listing Management — List & Create

**Files:**
- Create: `frontend/src/app/vendor/listings/page.tsx`
- Create: `frontend/src/app/vendor/listings/new/page.tsx`
- Create: `frontend/src/components/vendor/listing-status-badge.tsx`
- Create: `frontend/src/components/vendor/listing-form.tsx`

- [ ] **Step 1: Create ListingStatusBadge**

`frontend/src/components/vendor/listing-status-badge.tsx`:

```tsx
const STATUS_STYLES: Record<string, string> = {
  draft: 'bg-gray-100 text-gray-700',
  pending: 'bg-yellow-50 text-yellow-700',
  published: 'bg-green-50 text-green-700',
  rejected: 'bg-red-50 text-red-700',
}

export function ListingStatusBadge({ status }: { status: string }) {
  return (
    <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_STYLES[status] || STATUS_STYLES.draft}`}>
      {status.charAt(0).toUpperCase() + status.slice(1).replace('_', ' ')}
    </span>
  )
}
```

- [ ] **Step 2: Create listing form**

`frontend/src/components/vendor/listing-form.tsx`:

```tsx
'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import useSWR from 'swr'
import { categoryService } from '@/services/api/category-service'
import { cityService } from '@/services/api/city-service'
import type { VendorListingCreate } from '@/types/vendor-portal'
import type { Category, City } from '@/types'

interface ListingFormProps {
  initialData?: Partial<VendorListingCreate> & { id?: number }
  listingType: 'venue' | 'vendor'
  onSubmit: (data: VendorListingCreate) => Promise<void>
}

export function ListingForm({ initialData, listingType, onSubmit }: ListingFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const { data: categories } = useSWR(`categories-${listingType}`, () =>
    categoryService.list(listingType).then((r) => r.data)
  )
  const { data: cities } = useSWR('cities', () =>
    cityService.list().then((r) => r.data)
  )

  const [title, setTitle] = useState(initialData?.title || '')
  const [slug, setSlug] = useState(initialData?.slug || '')
  const [description, setDescription] = useState(initialData?.description || '')
  const [category, setCategory] = useState<number>(initialData?.category || 0)
  const [subcategory, setSubcategory] = useState<number | null>(initialData?.subcategory || null)
  const [city, setCity] = useState<number>(initialData?.city || 0)
  const [address, setAddress] = useState(initialData?.address || '')
  const [phone, setPhone] = useState(initialData?.phone || '')
  const [whatsapp, setWhatsapp] = useState(initialData?.whatsapp || '')
  const [email, setEmail] = useState(initialData?.email || '')
  const [budgetMin, setBudgetMin] = useState(initialData?.budget_min?.toString() || '')
  const [budgetMax, setBudgetMax] = useState(initialData?.budget_max?.toString() || '')
  // Venue-specific
  const [capacity, setCapacity] = useState(initialData?.capacity?.toString() || '')
  const [roomsAvailable, setRoomsAvailable] = useState(initialData?.rooms_available?.toString() || '')
  const [amenities, setAmenities] = useState(initialData?.amenities?.join(', ') || '')
  // Vendor-specific
  const [servicesOffered, setServicesOffered] = useState(initialData?.services_offered?.join(', ') || '')

  useEffect(() => {
    if (!initialData?.slug && title) {
      setSlug(title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''))
    }
  }, [title, initialData?.slug])

  const selectedCategory = categories?.find((c: Category) => c.id === category)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title || !category || !city) { setError('Title, category, and city are required'); return }
    setLoading(true)
    setError('')
    try {
      const data: VendorListingCreate = {
        title, slug, description, category, subcategory, city, address, phone, whatsapp, email,
        budget_min: budgetMin ? Number(budgetMin) : null,
        budget_max: budgetMax ? Number(budgetMax) : null,
        ...(listingType === 'venue' && {
          capacity: capacity ? Number(capacity) : null,
          rooms_available: roomsAvailable ? Number(roomsAvailable) : null,
          amenities: amenities ? amenities.split(',').map((s) => s.trim()).filter(Boolean) : [],
        }),
        ...(listingType === 'vendor' && {
          services_offered: servicesOffered ? servicesOffered.split(',').map((s) => s.trim()).filter(Boolean) : [],
        }),
      }
      await onSubmit(data)
      router.push('/vendor/listings')
    } catch (err: any) {
      setError(err.response?.data?.detail || err.response?.data?.slug?.[0] || 'Failed to save listing')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl space-y-6">
      {error && <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg">{error}</div>}

      <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
        <h3 className="font-semibold">Basic Info</h3>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
          <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} required
            className="w-full px-3 py-2 border rounded-lg text-sm" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Slug</label>
          <input type="text" value={slug} onChange={(e) => setSlug(e.target.value)}
            className="w-full px-3 py-2 border rounded-lg text-sm bg-gray-50" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4}
            className="w-full px-3 py-2 border rounded-lg text-sm" />
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
        <h3 className="font-semibold">Category & Location</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
            <select value={category} onChange={(e) => { setCategory(Number(e.target.value)); setSubcategory(null) }} required
              className="w-full px-3 py-2 border rounded-lg text-sm">
              <option value={0}>Select category</option>
              {categories?.map((c: Category) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Sub-category</label>
            <select value={subcategory || ''} onChange={(e) => setSubcategory(e.target.value ? Number(e.target.value) : null)}
              className="w-full px-3 py-2 border rounded-lg text-sm">
              <option value="">None</option>
              {selectedCategory?.subcategories.map((sc) => <option key={sc.id} value={sc.id}>{sc.name}</option>)}
            </select>
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">City *</label>
          <select value={city} onChange={(e) => setCity(Number(e.target.value))} required
            className="w-full px-3 py-2 border rounded-lg text-sm">
            <option value={0}>Select city</option>
            {cities?.map((c: City) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
          <textarea value={address} onChange={(e) => setAddress(e.target.value)} rows={2}
            className="w-full px-3 py-2 border rounded-lg text-sm" />
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
        <h3 className="font-semibold">Contact Details</h3>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
            <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">WhatsApp</label>
            <input type="tel" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg text-sm" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
        <h3 className="font-semibold">Pricing</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Budget Min (₹)</label>
            <input type="number" value={budgetMin} onChange={(e) => setBudgetMin(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Budget Max (₹)</label>
            <input type="number" value={budgetMax} onChange={(e) => setBudgetMax(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg text-sm" />
          </div>
        </div>
      </div>

      {listingType === 'venue' && (
        <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
          <h3 className="font-semibold">Venue Details</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Capacity</label>
              <input type="number" value={capacity} onChange={(e) => setCapacity(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Rooms Available</label>
              <input type="number" value={roomsAvailable} onChange={(e) => setRoomsAvailable(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg text-sm" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Amenities (comma-separated)</label>
            <input type="text" value={amenities} onChange={(e) => setAmenities(e.target.value)}
              placeholder="e.g. Parking, AC, WiFi, Generator" className="w-full px-3 py-2 border rounded-lg text-sm" />
          </div>
        </div>
      )}

      {listingType === 'vendor' && (
        <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
          <h3 className="font-semibold">Services</h3>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Services Offered (comma-separated)</label>
            <input type="text" value={servicesOffered} onChange={(e) => setServicesOffered(e.target.value)}
              placeholder="e.g. Wedding Photography, Pre-wedding Shoot" className="w-full px-3 py-2 border rounded-lg text-sm" />
          </div>
        </div>
      )}

      <div className="flex gap-3">
        <button type="submit" disabled={loading}
          className="px-6 py-2.5 bg-[var(--color-primary)] text-white rounded-lg hover:bg-[var(--color-primary-light)] disabled:opacity-50 transition font-medium text-sm">
          {loading ? 'Saving...' : (initialData?.id ? 'Update Listing' : 'Create Listing')}
        </button>
        <button type="button" onClick={() => router.back()}
          className="px-6 py-2.5 border border-gray-300 rounded-lg text-sm hover:bg-gray-50 transition">
          Cancel
        </button>
      </div>
    </form>
  )
}
```

- [ ] **Step 3: Create listings list page**

`frontend/src/app/vendor/listings/page.tsx`:

```tsx
'use client'

import { useState } from 'react'
import Link from 'next/link'
import useSWR from 'swr'
import { vendorPortalService } from '@/services/api/vendor-portal-service'
import { ListingStatusBadge } from '@/components/vendor/listing-status-badge'
import type { VendorListing } from '@/types/vendor-portal'

export default function VendorListingsPage() {
  const [tab, setTab] = useState<'venues' | 'services'>('services')

  const { data: venues, isLoading: venuesLoading } = useSWR('vendor-venues-list', () =>
    vendorPortalService.listVenues().then((r) => r.data)
  )
  const { data: services, isLoading: servicesLoading } = useSWR('vendor-services-list', () =>
    vendorPortalService.listVendorListings().then((r) => r.data)
  )

  const listings = tab === 'venues' ? venues?.results : services?.results
  const loading = tab === 'venues' ? venuesLoading : servicesLoading

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">My Listings</h1>
        <div className="flex gap-2">
          <Link href="/vendor/listings/new?type=vendor"
            className="px-4 py-2 bg-[var(--color-primary)] text-white rounded-lg text-sm hover:bg-[var(--color-primary-light)] transition">
            + New Service Listing
          </Link>
          <Link href="/vendor/listings/new?type=venue"
            className="px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50 transition">
            + New Venue Listing
          </Link>
        </div>
      </div>

      <div className="flex gap-1 mb-4 bg-gray-100 rounded-lg p-1 w-fit">
        <button onClick={() => setTab('services')}
          className={`px-4 py-1.5 rounded-md text-sm transition ${tab === 'services' ? 'bg-white shadow-sm font-medium' : 'text-gray-600'}`}>
          Service Listings ({services?.count || 0})
        </button>
        <button onClick={() => setTab('venues')}
          className={`px-4 py-1.5 rounded-md text-sm transition ${tab === 'venues' ? 'bg-white shadow-sm font-medium' : 'text-gray-600'}`}>
          Venue Listings ({venues?.count || 0})
        </button>
      </div>

      {loading ? (
        <p className="text-gray-500 py-8 text-center">Loading...</p>
      ) : !listings?.length ? (
        <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
          <p className="text-gray-500">No listings yet</p>
          <p className="text-sm text-gray-400 mt-1">Create your first listing to get started</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Title</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Category</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">City</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Status</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Views</th>
                <th className="text-right px-4 py-3 font-medium text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {listings.map((listing: VendorListing) => (
                <tr key={listing.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <p className="font-medium">{listing.title}</p>
                    {listing.status === 'rejected' && listing.rejection_reason && (
                      <p className="text-xs text-red-500 mt-0.5">Reason: {listing.rejection_reason}</p>
                    )}
                  </td>
                  <td className="px-4 py-3 text-gray-600">{listing.category_name}</td>
                  <td className="px-4 py-3 text-gray-600">{listing.city_name}</td>
                  <td className="px-4 py-3"><ListingStatusBadge status={listing.status} /></td>
                  <td className="px-4 py-3 text-gray-600">{listing.view_count}</td>
                  <td className="px-4 py-3 text-right">
                    <Link href={`/vendor/listings/${listing.id}/edit?type=${tab === 'venues' ? 'venue' : 'vendor'}`}
                      className="text-[var(--color-primary)] hover:underline text-sm">
                      Edit
                    </Link>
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

- [ ] **Step 4: Create new listing page**

`frontend/src/app/vendor/listings/new/page.tsx`:

```tsx
'use client'

import { useSearchParams } from 'next/navigation'
import { ListingForm } from '@/components/vendor/listing-form'
import { vendorPortalService } from '@/services/api/vendor-portal-service'
import type { VendorListingCreate } from '@/types/vendor-portal'

export default function NewListingPage() {
  const searchParams = useSearchParams()
  const listingType = (searchParams.get('type') as 'venue' | 'vendor') || 'vendor'

  const handleSubmit = async (data: VendorListingCreate) => {
    if (listingType === 'venue') {
      await vendorPortalService.createVenue(data)
    } else {
      await vendorPortalService.createVendorListing(data)
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">
        New {listingType === 'venue' ? 'Venue' : 'Service'} Listing
      </h1>
      <ListingForm listingType={listingType} onSubmit={handleSubmit} />
    </div>
  )
}
```

- [ ] **Step 5: Verify build**

```bash
cd C:/Projects/Zartek/Aagosh/frontend
npm run build
```

- [ ] **Step 6: Commit**

```bash
cd C:/Projects/Zartek/Aagosh
git add frontend/src/
git commit -m "feat: add vendor listing management with list and create pages"
```

---

## Task 6: Listing Management — Edit & Images

**Files:**
- Create: `frontend/src/app/vendor/listings/[id]/edit/page.tsx`
- Create: `frontend/src/components/vendor/image-manager.tsx`

- [ ] **Step 1: Create ImageManager component**

`frontend/src/components/vendor/image-manager.tsx`:

```tsx
'use client'

import { useState, useRef } from 'react'
import Image from 'next/image'

interface ManagedImage {
  id: number
  image: string
  is_primary: boolean
  order: number
}

interface ImageManagerProps {
  images: ManagedImage[]
  onUpload: (file: File, isPrimary: boolean) => Promise<void>
  onDelete: (imageId: number) => Promise<void>
}

export function ImageManager({ images, onUpload, onDelete }: ImageManagerProps) {
  const [uploading, setUploading] = useState(false)
  const [deleting, setDeleting] = useState<number | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      await onUpload(file, images.length === 0)
    } catch {}
    setUploading(false)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleDelete = async (imageId: number) => {
    setDeleting(imageId)
    try {
      await onDelete(imageId)
    } catch {}
    setDeleting(null)
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <h3 className="font-semibold mb-4">Images</h3>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 mb-4">
        {images.map((img) => (
          <div key={img.id} className="relative group aspect-[4/3] rounded-lg overflow-hidden bg-gray-100">
            <Image src={img.image} alt="" fill unoptimized className="object-cover" />
            {img.is_primary && (
              <span className="absolute top-1 left-1 bg-[var(--color-primary)] text-white text-xs px-1.5 py-0.5 rounded">Primary</span>
            )}
            <button
              onClick={() => handleDelete(img.id)}
              disabled={deleting === img.id}
              className="absolute top-1 right-1 bg-red-500 text-white w-6 h-6 rounded-full text-xs opacity-0 group-hover:opacity-100 transition disabled:opacity-50"
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
      <button onClick={() => fileInputRef.current?.click()} disabled={uploading}
        className="px-4 py-2 border border-dashed border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-50 transition w-full">
        {uploading ? 'Uploading...' : '+ Upload Image'}
      </button>
    </div>
  )
}
```

- [ ] **Step 2: Create edit listing page**

`frontend/src/app/vendor/listings/[id]/edit/page.tsx`:

```tsx
'use client'

import { use } from 'react'
import { useSearchParams } from 'next/navigation'
import useSWR, { mutate } from 'swr'
import { vendorPortalService } from '@/services/api/vendor-portal-service'
import { ListingForm } from '@/components/vendor/listing-form'
import { ImageManager } from '@/components/vendor/image-manager'
import { ListingStatusBadge } from '@/components/vendor/listing-status-badge'
import type { VendorListingCreate } from '@/types/vendor-portal'

export default function EditListingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const searchParams = useSearchParams()
  const listingType = (searchParams.get('type') as 'venue' | 'vendor') || 'vendor'
  const listingId = Number(id)

  const swrKey = `vendor-listing-${listingType}-${listingId}`
  const { data: listing, isLoading } = useSWR(swrKey, () => {
    if (listingType === 'venue') {
      return vendorPortalService.getVenue(listingId).then((r) => r.data)
    }
    return vendorPortalService.getVendorListing(listingId).then((r) => r.data)
  })

  if (isLoading) return <p className="text-gray-500 py-8">Loading...</p>
  if (!listing) return <p className="text-gray-500 py-8">Listing not found</p>

  const handleSubmit = async (data: VendorListingCreate) => {
    if (listingType === 'venue') {
      await vendorPortalService.updateVenue(listingId, data)
    } else {
      await vendorPortalService.updateVendorListing(listingId, data)
    }
  }

  const handleUpload = async (file: File, isPrimary: boolean) => {
    if (listingType === 'venue') {
      await vendorPortalService.uploadVenueImage(listingId, file, isPrimary)
    } else {
      await vendorPortalService.uploadVendorImage(listingId, file, isPrimary)
    }
    mutate(swrKey)
  }

  const handleDeleteImage = async (imageId: number) => {
    if (listingType === 'venue') {
      await vendorPortalService.deleteVenueImage(listingId, imageId)
    } else {
      await vendorPortalService.deleteVendorImage(listingId, imageId)
    }
    mutate(swrKey)
  }

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <h1 className="text-2xl font-bold">Edit Listing</h1>
        <ListingStatusBadge status={listing.status} />
      </div>

      {listing.status === 'rejected' && listing.rejection_reason && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl">
          <p className="text-sm font-medium text-red-700">Rejection Reason:</p>
          <p className="text-sm text-red-600 mt-1">{listing.rejection_reason}</p>
        </div>
      )}

      <div className="space-y-6">
        <ImageManager images={listing.images || []} onUpload={handleUpload} onDelete={handleDeleteImage} />
        <ListingForm initialData={listing} listingType={listingType} onSubmit={handleSubmit} />
      </div>
    </div>
  )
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
git add frontend/src/
git commit -m "feat: add listing edit page with image upload/delete management"
```

---

## Task 7: Lead Inbox

**Files:**
- Create: `frontend/src/app/vendor/leads/page.tsx`

- [ ] **Step 1: Create leads page**

`frontend/src/app/vendor/leads/page.tsx`:

```tsx
'use client'

import { useState } from 'react'
import useSWR from 'swr'
import { vendorLeadService } from '@/services/api/vendor-lead-service'
import type { VendorLeadItem, VendorLeadDetail } from '@/types/vendor-portal'

const METHOD_LABELS: Record<string, string> = {
  call: '📞 Call',
  whatsapp: '💬 WhatsApp',
  concierge: '🎯 Concierge',
}

const STATUS_STYLES: Record<string, string> = {
  new: 'bg-blue-50 text-blue-700',
  in_progress: 'bg-yellow-50 text-yellow-700',
  closed: 'bg-gray-100 text-gray-600',
}

export default function VendorLeadsPage() {
  const [selectedId, setSelectedId] = useState<number | null>(null)

  const { data, isLoading } = useSWR('vendor-leads-list', () =>
    vendorLeadService.list().then((r) => r.data)
  )

  const { data: selectedLead } = useSWR(
    selectedId ? `vendor-lead-${selectedId}` : null,
    () => vendorLeadService.get(selectedId!).then((r) => r.data)
  )

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Lead Inbox</h1>

      {isLoading ? (
        <p className="text-gray-500 py-8 text-center">Loading...</p>
      ) : !data?.results?.length ? (
        <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
          <p className="text-gray-500">No leads yet</p>
          <p className="text-sm text-gray-400 mt-1">Leads will appear here when users enquire about your listings</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Contact</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Listing</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Method</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Status</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {data.results.map((lead: VendorLeadItem) => (
                  <tr key={lead.id} onClick={() => setSelectedId(lead.id)}
                    className={`hover:bg-gray-50 cursor-pointer ${selectedId === lead.id ? 'bg-blue-50' : ''}`}>
                    <td className="px-4 py-3">
                      <p className="font-medium">{lead.user_name || 'Unknown'}</p>
                      <p className="text-xs text-gray-500">{lead.user_phone}</p>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{lead.venue_title || lead.vendor_title}</td>
                    <td className="px-4 py-3">{METHOD_LABELS[lead.method] || lead.method}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_STYLES[lead.status] || ''}`}>
                        {lead.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-500 text-xs">
                      {new Date(lead.created_at).toLocaleDateString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-5">
            {selectedLead ? (
              <div className="space-y-3">
                <h3 className="font-semibold">Lead Details</h3>
                <div className="text-sm space-y-2">
                  <p><span className="text-gray-500">Name:</span> {selectedLead.user_name || 'N/A'}</p>
                  <p><span className="text-gray-500">Phone:</span> {selectedLead.user_phone || 'N/A'}</p>
                  {selectedLead.user_email && <p><span className="text-gray-500">Email:</span> {selectedLead.user_email}</p>}
                  <p><span className="text-gray-500">Listing:</span> {selectedLead.venue_title || selectedLead.vendor_title}</p>
                  <p><span className="text-gray-500">Method:</span> {METHOD_LABELS[selectedLead.method]}</p>
                  <p><span className="text-gray-500">Date:</span> {new Date(selectedLead.created_at).toLocaleString('en-IN')}</p>
                  {selectedLead.requirements && (
                    <div>
                      <p className="text-gray-500">Requirements:</p>
                      <p className="mt-1 p-2 bg-gray-50 rounded text-gray-700">{selectedLead.requirements}</p>
                    </div>
                  )}
                  {selectedLead.event_date && <p><span className="text-gray-500">Event Date:</span> {selectedLead.event_date}</p>}
                  {selectedLead.guest_count && <p><span className="text-gray-500">Guests:</span> {selectedLead.guest_count}</p>}
                </div>
              </div>
            ) : (
              <p className="text-gray-400 text-sm text-center py-8">Select a lead to view details</p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 2: Verify build**

```bash
cd C:/Projects/Zartek/Aagosh/frontend
npm run build
```

- [ ] **Step 3: Commit**

```bash
cd C:/Projects/Zartek/Aagosh
git add frontend/src/app/vendor/leads/
git commit -m "feat: add vendor lead inbox with detail view"
```

---

## Task 8: Vendor Profile

**Files:**
- Create: `frontend/src/app/vendor/profile/page.tsx`

- [ ] **Step 1: Create profile page**

`frontend/src/app/vendor/profile/page.tsx`:

```tsx
'use client'

import { useState } from 'react'
import { useAuth } from '@/hooks/use-auth'
import apiClient from '@/services/api/axios-client'

export default function VendorProfilePage() {
  const { user, login, tokens } = useAuth()
  const [name, setName] = useState(user?.name || '')
  const [phone, setPhone] = useState(user?.phone || '')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [passwordSaved, setPasswordSaved] = useState(false)
  const [changingPassword, setChangingPassword] = useState(false)

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setSaved(false)
    try {
      // Update user info via a simple PATCH (if backend supports it)
      // For now, just update local state since the backend doesn't have a profile update endpoint
      if (user && tokens) {
        login({ ...user, name, phone }, tokens)
        setSaved(true)
        setTimeout(() => setSaved(false), 3000)
      }
    } catch {}
    setSaving(false)
  }

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    if (newPassword.length < 8) { setPasswordError('Password must be at least 8 characters'); return }
    setChangingPassword(true)
    setPasswordError('')
    setPasswordSaved(false)
    try {
      await apiClient.post('/auth/password/change/', {
        old_password: currentPassword,
        new_password1: newPassword,
        new_password2: newPassword,
      })
      setPasswordSaved(true)
      setCurrentPassword('')
      setNewPassword('')
      setTimeout(() => setPasswordSaved(false), 3000)
    } catch (err: any) {
      setPasswordError(err.response?.data?.old_password?.[0] || err.response?.data?.new_password2?.[0] || 'Failed to change password')
    }
    setChangingPassword(false)
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Profile</h1>

      <div className="max-w-lg space-y-6">
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="font-semibold mb-4">Business Information</h3>
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input type="email" value={user?.email || ''} disabled
                className="w-full px-3 py-2 border rounded-lg text-sm bg-gray-50 text-gray-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Business Name</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
              <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg text-sm" />
            </div>
            <button type="submit" disabled={saving}
              className="px-4 py-2 bg-[var(--color-primary)] text-white rounded-lg text-sm disabled:opacity-50">
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
            {saved && <p className="text-sm text-green-600">Profile updated</p>}
          </form>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="font-semibold mb-4">Change Password</h3>
          {passwordError && <div className="mb-3 p-2 bg-red-50 text-red-600 text-sm rounded">{passwordError}</div>}
          <form onSubmit={handleChangePassword} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Current Password</label>
              <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required
                className="w-full px-3 py-2 border rounded-lg text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
              <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required minLength={8}
                className="w-full px-3 py-2 border rounded-lg text-sm" />
            </div>
            <button type="submit" disabled={changingPassword}
              className="px-4 py-2 bg-[var(--color-primary)] text-white rounded-lg text-sm disabled:opacity-50">
              {changingPassword ? 'Changing...' : 'Change Password'}
            </button>
            {passwordSaved && <p className="text-sm text-green-600">Password changed successfully</p>}
          </form>
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Verify build**

```bash
cd C:/Projects/Zartek/Aagosh/frontend
npm run build
```

- [ ] **Step 3: Commit**

```bash
cd C:/Projects/Zartek/Aagosh
git add frontend/src/app/vendor/profile/
git commit -m "feat: add vendor profile page with password change"
```

---

## Task 9: Build Verification & Final Polish

**Files:**
- Modify: various files for build fixes

- [ ] **Step 1: Run full build**

```bash
cd C:/Projects/Zartek/Aagosh/frontend
npm run build
```

Fix any TypeScript or lint errors.

- [ ] **Step 2: Run lint**

```bash
cd C:/Projects/Zartek/Aagosh/frontend
npm run lint
```

Fix any lint issues.

- [ ] **Step 3: Verify all vendor routes compile**

Check that these routes appear in the build output:
- `/vendor/login`
- `/vendor/register`
- `/vendor/dashboard`
- `/vendor/listings`
- `/vendor/listings/new`
- `/vendor/listings/[id]/edit`
- `/vendor/leads`
- `/vendor/profile`

- [ ] **Step 4: Commit any fixes**

```bash
cd C:/Projects/Zartek/Aagosh
git add frontend/
git commit -m "fix: resolve vendor portal build errors and polish"
```

Only commit if there were actual changes.

---

## Route Summary

| Route | Auth | Description |
|-------|------|-------------|
| `/vendor/login` | Public | Vendor email/password login |
| `/vendor/register` | Public | Vendor registration (pending approval) |
| `/vendor/dashboard` | Vendor | Stats: listings, leads, views |
| `/vendor/listings` | Vendor | All vendor's listings (venues + services) |
| `/vendor/listings/new?type=venue\|vendor` | Vendor | Create new listing |
| `/vendor/listings/[id]/edit?type=venue\|vendor` | Vendor | Edit listing + manage images |
| `/vendor/leads` | Vendor | Lead inbox with detail view |
| `/vendor/profile` | Vendor | Business info + password change |
