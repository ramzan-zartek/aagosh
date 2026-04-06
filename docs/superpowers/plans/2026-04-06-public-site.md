# Public Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the public-facing Next.js frontend for Aagosh — homepage, venue/vendor listings, detail pages, OTP auth, lead generation, and SEO.

**Architecture:** Next.js 16 App Router with `[country]/[locale]` routing (next-intl). Server components for SEO-critical pages, client components for interactivity (auth, filters, modals). API layer via Axios services calling the Django backend. Auth context stores JWT tokens in cookies.

**Tech Stack:** Next.js 16, React 19, TypeScript, Tailwind CSS 4, next-intl, Axios, SWR

---

## File Structure

```
frontend/
├── package.json
├── next.config.ts
├── tsconfig.json
├── tailwind.config.ts
├── postcss.config.mjs
├── .env.local
├── messages/
│   └── en.json
├── public/
│   └── images/
├── src/
│   ├── app/
│   │   ├── layout.tsx                          # Root HTML layout
│   │   ├── page.tsx                            # Redirect to /in/en
│   │   ├── globals.css                         # Tailwind imports + global styles
│   │   └── [country]/
│   │       ├── layout.tsx                      # Country validation
│   │       └── [locale]/
│   │           ├── layout.tsx                  # Locale layout + providers
│   │           ├── page.tsx                    # Homepage
│   │           ├── venues/
│   │           │   ├── page.tsx                # Venue listing (all)
│   │           │   ├── [category]/
│   │           │   │   ├── page.tsx            # Venue listing by category
│   │           │   │   └── [slug]/
│   │           │   │       └── page.tsx        # Venue detail
│   │           ├── vendors/
│   │           │   ├── page.tsx                # Vendor listing (all)
│   │           │   ├── [category]/
│   │           │   │   ├── page.tsx            # Vendor listing by category
│   │           │   │   └── [slug]/
│   │           │   │       └── page.tsx        # Vendor detail
│   ├── components/
│   │   ├── layout/
│   │   │   ├── header.tsx
│   │   │   ├── footer.tsx
│   │   │   └── mobile-nav.tsx
│   │   ├── shared/
│   │   │   └── ui/
│   │   │       ├── button.tsx
│   │   │       ├── input.tsx
│   │   │       ├── modal.tsx
│   │   │       ├── select.tsx
│   │   │       ├── range-slider.tsx
│   │   │       ├── rating-stars.tsx
│   │   │       ├── pagination.tsx
│   │   │       └── image-gallery.tsx
│   │   ├── auth/
│   │   │   └── login-modal.tsx
│   │   ├── home/
│   │   │   ├── hero-search.tsx
│   │   │   ├── category-grid.tsx
│   │   │   ├── featured-section.tsx
│   │   │   └── banner-carousel.tsx
│   │   ├── listing/
│   │   │   ├── listing-card.tsx
│   │   │   ├── listing-grid.tsx
│   │   │   ├── filter-sidebar.tsx
│   │   │   └── sort-bar.tsx
│   │   └── detail/
│   │       ├── detail-header.tsx
│   │       ├── contact-section.tsx
│   │       ├── concierge-modal.tsx
│   │       └── related-listings.tsx
│   ├── contexts/
│   │   └── auth-provider.tsx
│   ├── hooks/
│   │   ├── use-auth.ts
│   │   └── use-login-gate.ts
│   ├── services/
│   │   └── api/
│   │       ├── axios-client.ts
│   │       ├── auth-service.ts
│   │       ├── venue-service.ts
│   │       ├── vendor-service.ts
│   │       ├── category-service.ts
│   │       ├── city-service.ts
│   │       ├── banner-service.ts
│   │       └── lead-service.ts
│   ├── types/
│   │   └── index.ts
│   ├── constants/
│   │   └── index.ts
│   ├── utils/
│   │   └── seo.ts
│   └── i18n/
│       ├── routing.ts
│       └── request.ts
```

---

## Task 1: Project Scaffold & Configuration

**Files:**
- Create: `frontend/package.json` (via create-next-app)
- Create: `frontend/next.config.ts`
- Create: `frontend/tsconfig.json`
- Create: `frontend/.env.local`
- Create: `frontend/src/app/globals.css`
- Create: `frontend/src/app/layout.tsx`
- Create: `frontend/src/app/page.tsx`

- [ ] **Step 1: Create Next.js project**

```bash
cd C:/Projects/Zartek/Aagosh/frontend
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --turbopack --yes
```

This scaffolds the project with TypeScript, Tailwind CSS, ESLint, App Router, and `src/` directory.

- [ ] **Step 2: Install dependencies**

```bash
cd C:/Projects/Zartek/Aagosh/frontend
npm install next-intl axios swr
npm install -D @types/node
```

- [ ] **Step 3: Create .env.local**

```
NEXT_PUBLIC_API_URL=http://localhost:8000/api
NEXT_PUBLIC_DEFAULT_COUNTRY=in
NEXT_PUBLIC_DEFAULT_LOCALE=en
```

- [ ] **Step 4: Configure next.config.ts**

`frontend/next.config.ts`:

```typescript
import type { NextConfig } from 'next'
import createNextIntlPlugin from 'next-intl/plugin'

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts')

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '8000',
      },
    ],
  },
}

export default withNextIntl(nextConfig)
```

- [ ] **Step 5: Set up globals.css**

`frontend/src/app/globals.css`:

```css
@import "tailwindcss";

:root {
  --color-primary: #1a365d;
  --color-primary-light: #2a4a7f;
  --color-accent: #e53e3e;
  --color-bg: #ffffff;
  --color-bg-secondary: #f7fafc;
  --color-text: #1a202c;
  --color-text-secondary: #718096;
  --color-border: #e2e8f0;
}

body {
  font-family: system-ui, -apple-system, sans-serif;
  color: var(--color-text);
  background: var(--color-bg);
}
```

- [ ] **Step 6: Set up root layout**

`frontend/src/app/layout.tsx`:

```tsx
import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'EZvenues - Find Venues & Vendors for Your Event',
  description: 'Discover and book the best venues and vendors for weddings, parties, and events.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
```

- [ ] **Step 7: Set up root redirect**

`frontend/src/app/page.tsx`:

```tsx
import { redirect } from 'next/navigation'

export default function RootPage() {
  redirect(`/${process.env.NEXT_PUBLIC_DEFAULT_COUNTRY}/${process.env.NEXT_PUBLIC_DEFAULT_LOCALE}`)
}
```

- [ ] **Step 8: Verify dev server starts**

```bash
cd C:/Projects/Zartek/Aagosh/frontend
npm run dev
```

Visit `http://localhost:3000` — should redirect to `/in/en`. Will show 404 since the locale page doesn't exist yet. That's expected.

- [ ] **Step 9: Commit**

```bash
cd C:/Projects/Zartek/Aagosh
git add frontend/ -f
git commit -m "feat: scaffold Next.js frontend with TypeScript, Tailwind, and next-intl"
```

---

## Task 2: Internationalization, Routing & Layout Shell

**Files:**
- Create: `frontend/src/i18n/routing.ts`
- Create: `frontend/src/i18n/request.ts`
- Create: `frontend/messages/en.json`
- Create: `frontend/src/app/[country]/layout.tsx`
- Create: `frontend/src/app/[country]/[locale]/layout.tsx`
- Create: `frontend/src/app/[country]/[locale]/page.tsx`
- Create: `frontend/src/components/layout/header.tsx`
- Create: `frontend/src/components/layout/footer.tsx`
- Create: `frontend/src/components/layout/mobile-nav.tsx`
- Create: `frontend/src/types/index.ts`
- Create: `frontend/src/constants/index.ts`

- [ ] **Step 1: Create types**

`frontend/src/types/index.ts`:

```typescript
// API response types matching Django backend

export interface User {
  id: number
  email: string | null
  phone: string | null
  name: string
  role: 'user' | 'vendor' | 'admin'
  is_approved: boolean
  created_at: string
}

export interface AuthTokens {
  access: string
  refresh: string
}

export interface City {
  id: number
  name: string
  slug: string
}

export interface SubCategory {
  id: number
  name: string
  slug: string
  order: number
  is_active: boolean
}

export interface Category {
  id: number
  name: string
  slug: string
  type: 'venue' | 'vendor'
  icon: string | null
  order: number
  subcategories: SubCategory[]
}

export interface VenueImage {
  id: number
  image: string
  is_primary: boolean
  order: number
}

export interface VenueListItem {
  id: number
  title: string
  slug: string
  city_name: string
  category_name: string
  subcategory_name: string | null
  budget_min: string | null
  budget_max: string | null
  capacity: number | null
  rating: string
  is_featured: boolean
  primary_image: VenueImage | null
}

export interface VenueDetail extends VenueListItem {
  description: string
  address: string
  rooms_available: number | null
  amenities: string[]
  images: VenueImage[]
  contact: {
    phone: string
    whatsapp: string
    email: string
  } | null
  view_count: number
  created_at: string
}

export interface VendorImage {
  id: number
  image: string
  is_primary: boolean
  order: number
}

export interface VendorListItem {
  id: number
  title: string
  slug: string
  city_name: string
  category_name: string
  subcategory_name: string | null
  budget_min: string | null
  budget_max: string | null
  rating: string
  is_verified: boolean
  is_featured: boolean
  primary_image: VendorImage | null
}

export interface VendorDetail extends VendorListItem {
  description: string
  address: string
  services_offered: string[]
  images: VendorImage[]
  contact: {
    phone: string
    whatsapp: string
    email: string
  } | null
  view_count: number
  created_at: string
}

export interface Banner {
  id: number
  title: string
  image: string
  link: string
}

export interface PaginatedResponse<T> {
  count: number
  next: string | null
  previous: string | null
  results: T[]
}

export interface LeadCreatePayload {
  venue?: number
  vendor?: number
  method: 'call' | 'whatsapp' | 'concierge'
  requirements?: string
  event_date?: string
  guest_count?: number
}
```

- [ ] **Step 2: Create constants**

`frontend/src/constants/index.ts`:

```typescript
export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api'
export const DEFAULT_COUNTRY = process.env.NEXT_PUBLIC_DEFAULT_COUNTRY || 'in'
export const DEFAULT_LOCALE = process.env.NEXT_PUBLIC_DEFAULT_LOCALE || 'en'

export const SUPPORTED_COUNTRIES = ['in'] as const
export const SUPPORTED_LOCALES = ['en'] as const
```

- [ ] **Step 3: Set up next-intl routing**

`frontend/src/i18n/routing.ts`:

```typescript
import { defineRouting } from 'next-intl/routing'

export const routing = defineRouting({
  locales: ['en'],
  defaultLocale: 'en',
})
```

`frontend/src/i18n/request.ts`:

```typescript
import { getRequestConfig } from 'next-intl/server'
import { routing } from './routing'

export default getRequestConfig(async ({ requestLocale }) => {
  let locale = await requestLocale
  if (!locale || !routing.locales.includes(locale as 'en')) {
    locale = routing.defaultLocale
  }

  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default,
  }
})
```

- [ ] **Step 4: Create translation file**

`frontend/messages/en.json`:

```json
{
  "common": {
    "search": "Search",
    "login": "Login",
    "logout": "Logout",
    "viewAll": "View All",
    "loading": "Loading...",
    "noResults": "No results found",
    "call": "Call",
    "whatsapp": "WhatsApp",
    "getLowestRate": "Get Lowest Rate",
    "filters": "Filters",
    "sortBy": "Sort By",
    "rating": "Rating",
    "newest": "Newest",
    "popularity": "Popularity",
    "apply": "Apply",
    "clear": "Clear",
    "budget": "Budget",
    "capacity": "Capacity",
    "rooms": "Rooms",
    "verified": "Verified"
  },
  "home": {
    "heroTitle": "Find the Perfect Venue & Vendors for Your Event",
    "heroSubtitle": "Browse top-rated venues and vendors in your city",
    "searchPlaceholder": "Search venues, vendors...",
    "featuredVenues": "Featured Venues",
    "featuredVendors": "Featured Vendors",
    "browseCategories": "Browse Categories",
    "venueCategories": "Venue Categories",
    "vendorCategories": "Vendor Categories"
  },
  "venue": {
    "title": "Venues",
    "capacity": "Capacity",
    "rooms": "Rooms Available",
    "amenities": "Amenities",
    "contactVenue": "Contact Venue",
    "relatedVenues": "Similar Venues"
  },
  "vendor": {
    "title": "Vendors",
    "services": "Services Offered",
    "contactVendor": "Contact Vendor",
    "relatedVendors": "Similar Vendors"
  },
  "auth": {
    "loginTitle": "Login to Continue",
    "loginSubtitle": "Enter your mobile number to view contact details",
    "phonePlaceholder": "Enter mobile number",
    "otpPlaceholder": "Enter OTP",
    "sendOtp": "Send OTP",
    "verifyOtp": "Verify OTP",
    "otpSent": "OTP sent to your mobile number"
  },
  "concierge": {
    "title": "Get the Lowest Rate",
    "description": "Our team will contact multiple venues matching your requirements and get you the best deal.",
    "requirementsPlaceholder": "Describe your event requirements...",
    "eventDate": "Event Date",
    "guestCount": "Expected Guests",
    "submit": "Submit Request"
  },
  "seo": {
    "venueListTitle": "Best {category} in {city} | EZvenues",
    "venueListDescription": "Find top-rated {category} for your event in {city}. Compare prices, capacity, and reviews.",
    "vendorListTitle": "Best {category} in {city} | EZvenues",
    "vendorListDescription": "Find top-rated {category} for your event in {city}. Compare prices and reviews.",
    "homeTitle": "EZvenues - Find Venues & Vendors for Your Event",
    "homeDescription": "Discover and book the best venues and vendors for weddings, parties, and events."
  }
}
```

- [ ] **Step 5: Create country layout**

`frontend/src/app/[country]/layout.tsx`:

```tsx
import { notFound } from 'next/navigation'
import { SUPPORTED_COUNTRIES } from '@/constants'

export default async function CountryLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ country: string }>
}) {
  const { country } = await params
  if (!SUPPORTED_COUNTRIES.includes(country as typeof SUPPORTED_COUNTRIES[number])) {
    notFound()
  }
  return <>{children}</>
}
```

- [ ] **Step 6: Create locale layout with header/footer**

`frontend/src/app/[country]/[locale]/layout.tsx`:

```tsx
import { NextIntlClientProvider } from 'next-intl'
import { getMessages } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { SUPPORTED_LOCALES } from '@/constants'
import { AuthProvider } from '@/contexts/auth-provider'
import { Header } from '@/components/layout/header'
import { Footer } from '@/components/layout/footer'

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ country: string; locale: string }>
}) {
  const { locale } = await params
  if (!SUPPORTED_LOCALES.includes(locale as typeof SUPPORTED_LOCALES[number])) {
    notFound()
  }

  const messages = await getMessages()

  return (
    <NextIntlClientProvider messages={messages}>
      <AuthProvider>
        <Header />
        <main className="min-h-screen">{children}</main>
        <Footer />
      </AuthProvider>
    </NextIntlClientProvider>
  )
}
```

- [ ] **Step 7: Create Header component**

`frontend/src/components/layout/header.tsx`:

```tsx
'use client'

import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { useAuth } from '@/hooks/use-auth'
import { useState } from 'react'
import { MobileNav } from './mobile-nav'

export function Header() {
  const t = useTranslations('common')
  const { user, logout } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/in/en" className="text-xl font-bold text-[var(--color-primary)]">
            EZvenues
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            <Link href="/in/en/venues" className="text-gray-600 hover:text-gray-900">
              Venues
            </Link>
            <Link href="/in/en/vendors" className="text-gray-600 hover:text-gray-900">
              Vendors
            </Link>
          </nav>

          <div className="hidden md:flex items-center gap-4">
            {user ? (
              <div className="flex items-center gap-3">
                <span className="text-sm text-gray-600">{user.name || user.phone}</span>
                <button
                  onClick={logout}
                  className="text-sm text-gray-500 hover:text-gray-700"
                >
                  {t('logout')}
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  window.dispatchEvent(new CustomEvent('open-login-modal'))
                }}
                className="px-4 py-2 bg-[var(--color-primary)] text-white rounded-lg text-sm hover:bg-[var(--color-primary-light)] transition"
              >
                {t('login')}
              </button>
            )}
          </div>

          <button
            className="md:hidden p-2"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {mobileOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {mobileOpen && <MobileNav onClose={() => setMobileOpen(false)} />}
    </header>
  )
}
```

- [ ] **Step 8: Create MobileNav component**

`frontend/src/components/layout/mobile-nav.tsx`:

```tsx
'use client'

import Link from 'next/link'
import { useAuth } from '@/hooks/use-auth'

export function MobileNav({ onClose }: { onClose: () => void }) {
  const { user, logout } = useAuth()

  return (
    <div className="md:hidden border-t border-gray-200 bg-white">
      <div className="px-4 py-3 space-y-2">
        <Link
          href="/in/en/venues"
          className="block py-2 text-gray-600 hover:text-gray-900"
          onClick={onClose}
        >
          Venues
        </Link>
        <Link
          href="/in/en/vendors"
          className="block py-2 text-gray-600 hover:text-gray-900"
          onClick={onClose}
        >
          Vendors
        </Link>
        <div className="border-t border-gray-100 pt-2">
          {user ? (
            <>
              <span className="block py-2 text-sm text-gray-600">{user.name || user.phone}</span>
              <button
                onClick={() => { logout(); onClose() }}
                className="block py-2 text-sm text-gray-500"
              >
                Logout
              </button>
            </>
          ) : (
            <button
              onClick={() => {
                window.dispatchEvent(new CustomEvent('open-login-modal'))
                onClose()
              }}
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
```

- [ ] **Step 9: Create Footer component**

`frontend/src/components/layout/footer.tsx`:

```tsx
import Link from 'next/link'

export function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-white text-lg font-bold mb-4">EZvenues</h3>
            <p className="text-sm">
              Find the perfect venue and vendors for your event.
            </p>
          </div>
          <div>
            <h4 className="text-white text-sm font-semibold mb-3">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/in/en/venues" className="hover:text-white">Venues</Link></li>
              <li><Link href="/in/en/vendors" className="hover:text-white">Vendors</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white text-sm font-semibold mb-3">Contact</h4>
            <p className="text-sm">info@ezvenues.com</p>
          </div>
        </div>
        <div className="border-t border-gray-800 mt-8 pt-8 text-sm text-center">
          &copy; {new Date().getFullYear()} EZvenues. All rights reserved.
        </div>
      </div>
    </footer>
  )
}
```

- [ ] **Step 10: Create placeholder locale homepage**

`frontend/src/app/[country]/[locale]/page.tsx`:

```tsx
export default function HomePage() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold">EZvenues</h1>
      <p className="text-gray-600 mt-2">Homepage coming soon</p>
    </div>
  )
}
```

- [ ] **Step 11: Create stub auth provider and hook (minimal, fleshed out in Task 4)**

`frontend/src/contexts/auth-provider.tsx`:

```tsx
'use client'

import { createContext, useState, useCallback, ReactNode } from 'react'
import type { User, AuthTokens } from '@/types'

export interface AuthContextType {
  user: User | null
  tokens: AuthTokens | null
  login: (user: User, tokens: AuthTokens) => void
  logout: () => void
  isAuthenticated: boolean
}

export const AuthContext = createContext<AuthContextType>({
  user: null,
  tokens: null,
  login: () => {},
  logout: () => {},
  isAuthenticated: false,
})

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [tokens, setTokens] = useState<AuthTokens | null>(null)

  const login = useCallback((user: User, tokens: AuthTokens) => {
    setUser(user)
    setTokens(tokens)
    if (typeof window !== 'undefined') {
      localStorage.setItem('access_token', tokens.access)
      localStorage.setItem('refresh_token', tokens.refresh)
      localStorage.setItem('user', JSON.stringify(user))
    }
  }, [])

  const logout = useCallback(() => {
    setUser(null)
    setTokens(null)
    if (typeof window !== 'undefined') {
      localStorage.removeItem('access_token')
      localStorage.removeItem('refresh_token')
      localStorage.removeItem('user')
    }
  }, [])

  return (
    <AuthContext.Provider value={{ user, tokens, login, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  )
}
```

`frontend/src/hooks/use-auth.ts`:

```typescript
'use client'

import { useContext } from 'react'
import { AuthContext } from '@/contexts/auth-provider'

export function useAuth() {
  return useContext(AuthContext)
}
```

- [ ] **Step 12: Verify dev server**

```bash
cd C:/Projects/Zartek/Aagosh/frontend
npm run dev
```

Visit `http://localhost:3000` — should redirect to `/in/en` and show the placeholder homepage with header and footer.

- [ ] **Step 13: Commit**

```bash
cd C:/Projects/Zartek/Aagosh
git add frontend/
git commit -m "feat: add i18n routing, layout shell with header/footer, types, and auth stub"
```

---

## Task 3: API Client & Service Layer

**Files:**
- Create: `frontend/src/services/api/axios-client.ts`
- Create: `frontend/src/services/api/auth-service.ts`
- Create: `frontend/src/services/api/venue-service.ts`
- Create: `frontend/src/services/api/vendor-service.ts`
- Create: `frontend/src/services/api/category-service.ts`
- Create: `frontend/src/services/api/city-service.ts`
- Create: `frontend/src/services/api/banner-service.ts`
- Create: `frontend/src/services/api/lead-service.ts`

- [ ] **Step 1: Create Axios client**

`frontend/src/services/api/axios-client.ts`:

```typescript
import axios from 'axios'
import { API_URL } from '@/constants'

const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

apiClient.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('access_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
  }
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('access_token')
      localStorage.removeItem('refresh_token')
      localStorage.removeItem('user')
    }
    return Promise.reject(error)
  },
)

// Server-side client (no auth headers, uses env var directly)
export const serverApiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

export default apiClient
```

- [ ] **Step 2: Create auth service**

`frontend/src/services/api/auth-service.ts`:

```typescript
import apiClient from './axios-client'
import type { User, AuthTokens } from '@/types'

interface OTPVerifyResponse {
  user: User
  tokens: AuthTokens
}

export const authService = {
  requestOTP: (phone: string) =>
    apiClient.post<{ message: string }>('/auth/otp/request/', { phone }),

  verifyOTP: (phone: string, otp: string) =>
    apiClient.post<OTPVerifyResponse>('/auth/otp/verify/', { phone, otp }),

  getMe: () =>
    apiClient.get<User>('/auth/me/'),

  logout: (refresh: string) =>
    apiClient.post('/auth/logout/', { refresh }),
}
```

- [ ] **Step 3: Create venue service**

`frontend/src/services/api/venue-service.ts`:

```typescript
import { serverApiClient } from './axios-client'
import apiClient from './axios-client'
import type { VenueListItem, VenueDetail, PaginatedResponse } from '@/types'

export interface VenueFilters {
  city?: string
  category?: string
  subcategory?: string
  budget_min?: number
  budget_max?: number
  capacity_min?: number
  capacity_max?: number
  rooms_min?: number
  rating_min?: number
  ordering?: string
  search?: string
  page?: number
}

export const venueService = {
  list: (filters: VenueFilters = {}) =>
    serverApiClient.get<PaginatedResponse<VenueListItem>>('/venues/', { params: filters }),

  getBySlug: (slug: string) =>
    serverApiClient.get<VenueDetail>(`/venues/${slug}/`),

  getFeatured: () =>
    serverApiClient.get<VenueListItem[]>('/venues/featured/'),

  // Client-side version (with auth for contact info)
  getBySlugAuth: (slug: string) =>
    apiClient.get<VenueDetail>(`/venues/${slug}/`),
}
```

- [ ] **Step 4: Create vendor service**

`frontend/src/services/api/vendor-service.ts`:

```typescript
import { serverApiClient } from './axios-client'
import apiClient from './axios-client'
import type { VendorListItem, VendorDetail, PaginatedResponse } from '@/types'

export interface VendorFilters {
  city?: string
  category?: string
  subcategory?: string
  budget_min?: number
  budget_max?: number
  rating_min?: number
  is_verified?: boolean
  ordering?: string
  search?: string
  page?: number
}

export const vendorService = {
  list: (filters: VendorFilters = {}) =>
    serverApiClient.get<PaginatedResponse<VendorListItem>>('/vendors/', { params: filters }),

  getBySlug: (slug: string) =>
    serverApiClient.get<VendorDetail>(`/vendors/${slug}/`),

  getFeatured: () =>
    serverApiClient.get<VendorListItem[]>('/vendors/featured/'),

  getBySlugAuth: (slug: string) =>
    apiClient.get<VendorDetail>(`/vendors/${slug}/`),
}
```

- [ ] **Step 5: Create category service**

`frontend/src/services/api/category-service.ts`:

```typescript
import { serverApiClient } from './axios-client'
import type { Category } from '@/types'

export const categoryService = {
  list: (type?: 'venue' | 'vendor') =>
    serverApiClient.get<Category[]>('/categories/', {
      params: type ? { type } : undefined,
    }),

  getBySlug: (slug: string) =>
    serverApiClient.get<Category>(`/categories/${slug}/`),
}
```

- [ ] **Step 6: Create city service**

`frontend/src/services/api/city-service.ts`:

```typescript
import { serverApiClient } from './axios-client'
import type { City } from '@/types'

export const cityService = {
  list: () =>
    serverApiClient.get<City[]>('/cities/'),
}
```

- [ ] **Step 7: Create banner service**

`frontend/src/services/api/banner-service.ts`:

```typescript
import { serverApiClient } from './axios-client'
import type { Banner } from '@/types'

export const bannerService = {
  list: () =>
    serverApiClient.get<Banner[]>('/banners/'),
}
```

- [ ] **Step 8: Create lead service**

`frontend/src/services/api/lead-service.ts`:

```typescript
import apiClient from './axios-client'
import type { LeadCreatePayload } from '@/types'

export const leadService = {
  create: (data: LeadCreatePayload) =>
    apiClient.post('/leads/', data),
}
```

- [ ] **Step 9: Commit**

```bash
cd C:/Projects/Zartek/Aagosh
git add frontend/src/services/
git commit -m "feat: add API service layer with Axios client for all backend endpoints"
```

---

## Task 4: Auth System — Login Modal & Token Persistence

**Files:**
- Modify: `frontend/src/contexts/auth-provider.tsx`
- Create: `frontend/src/components/auth/login-modal.tsx`
- Create: `frontend/src/hooks/use-login-gate.ts`
- Modify: `frontend/src/app/[country]/[locale]/layout.tsx`

- [ ] **Step 1: Update AuthProvider with token persistence on mount**

Replace `frontend/src/contexts/auth-provider.tsx`:

```tsx
'use client'

import { createContext, useState, useCallback, useEffect, ReactNode } from 'react'
import type { User, AuthTokens } from '@/types'
import { authService } from '@/services/api/auth-service'

export interface AuthContextType {
  user: User | null
  tokens: AuthTokens | null
  login: (user: User, tokens: AuthTokens) => void
  logout: () => void
  isAuthenticated: boolean
}

export const AuthContext = createContext<AuthContextType>({
  user: null,
  tokens: null,
  login: () => {},
  logout: () => {},
  isAuthenticated: false,
})

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [tokens, setTokens] = useState<AuthTokens | null>(null)

  useEffect(() => {
    if (typeof window === 'undefined') return
    const storedUser = localStorage.getItem('user')
    const accessToken = localStorage.getItem('access_token')
    const refreshToken = localStorage.getItem('refresh_token')
    if (storedUser && accessToken && refreshToken) {
      setUser(JSON.parse(storedUser))
      setTokens({ access: accessToken, refresh: refreshToken })
    }
  }, [])

  const login = useCallback((user: User, tokens: AuthTokens) => {
    setUser(user)
    setTokens(tokens)
    localStorage.setItem('access_token', tokens.access)
    localStorage.setItem('refresh_token', tokens.refresh)
    localStorage.setItem('user', JSON.stringify(user))
  }, [])

  const logout = useCallback(async () => {
    const refreshToken = localStorage.getItem('refresh_token')
    if (refreshToken) {
      try { await authService.logout(refreshToken) } catch {}
    }
    setUser(null)
    setTokens(null)
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    localStorage.removeItem('user')
  }, [])

  return (
    <AuthContext.Provider value={{ user, tokens, login, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  )
}
```

- [ ] **Step 2: Create LoginModal component**

`frontend/src/components/auth/login-modal.tsx`:

```tsx
'use client'

import { useState, useEffect, useCallback } from 'react'
import { useTranslations } from 'next-intl'
import { useAuth } from '@/hooks/use-auth'
import { authService } from '@/services/api/auth-service'

export function LoginModal() {
  const t = useTranslations('auth')
  const { login } = useAuth()
  const [isOpen, setIsOpen] = useState(false)
  const [phone, setPhone] = useState('')
  const [otp, setOtp] = useState('')
  const [step, setStep] = useState<'phone' | 'otp'>('phone')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const openModal = useCallback(() => {
    setIsOpen(true)
    setStep('phone')
    setPhone('')
    setOtp('')
    setError('')
  }, [])

  useEffect(() => {
    window.addEventListener('open-login-modal', openModal)
    return () => window.removeEventListener('open-login-modal', openModal)
  }, [openModal])

  const handleSendOTP = async () => {
    if (!phone.trim()) return
    setLoading(true)
    setError('')
    try {
      await authService.requestOTP(phone)
      setStep('otp')
    } catch {
      setError('Failed to send OTP. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyOTP = async () => {
    if (!otp.trim()) return
    setLoading(true)
    setError('')
    try {
      const { data } = await authService.verifyOTP(phone, otp)
      login(data.user, data.tokens)
      setIsOpen(false)
    } catch {
      setError('Invalid OTP. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={() => setIsOpen(false)} />
      <div className="relative bg-white rounded-xl p-6 w-full max-w-sm mx-4 shadow-xl">
        <button
          onClick={() => setIsOpen(false)}
          className="absolute top-3 right-3 text-gray-400 hover:text-gray-600"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <h2 className="text-lg font-bold mb-1">{t('loginTitle')}</h2>
        <p className="text-sm text-gray-500 mb-4">{t('loginSubtitle')}</p>

        {error && (
          <div className="mb-3 p-2 bg-red-50 text-red-600 text-sm rounded">{error}</div>
        )}

        {step === 'phone' ? (
          <div className="space-y-3">
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder={t('phonePlaceholder')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
              onKeyDown={(e) => e.key === 'Enter' && handleSendOTP()}
            />
            <button
              onClick={handleSendOTP}
              disabled={loading || !phone.trim()}
              className="w-full py-2 bg-[var(--color-primary)] text-white rounded-lg hover:bg-[var(--color-primary-light)] disabled:opacity-50 transition"
            >
              {loading ? '...' : t('sendOtp')}
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-green-600">{t('otpSent')}</p>
            <input
              type="text"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              placeholder={t('otpPlaceholder')}
              maxLength={6}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
              onKeyDown={(e) => e.key === 'Enter' && handleVerifyOTP()}
            />
            <button
              onClick={handleVerifyOTP}
              disabled={loading || !otp.trim()}
              className="w-full py-2 bg-[var(--color-primary)] text-white rounded-lg hover:bg-[var(--color-primary-light)] disabled:opacity-50 transition"
            >
              {loading ? '...' : t('verifyOtp')}
            </button>
            <button
              onClick={() => setStep('phone')}
              className="w-full text-sm text-gray-500 hover:text-gray-700"
            >
              Change number
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Create useLoginGate hook**

`frontend/src/hooks/use-login-gate.ts`:

```typescript
'use client'

import { useAuth } from './use-auth'
import { useCallback } from 'react'

export function useLoginGate() {
  const { isAuthenticated } = useAuth()

  const withAuth = useCallback(
    (action: () => void) => {
      if (isAuthenticated) {
        action()
      } else {
        window.dispatchEvent(new CustomEvent('open-login-modal'))
      }
    },
    [isAuthenticated],
  )

  return { withAuth, isAuthenticated }
}
```

- [ ] **Step 4: Add LoginModal to locale layout**

Update `frontend/src/app/[country]/[locale]/layout.tsx` — add `LoginModal` inside `AuthProvider`:

```tsx
import { LoginModal } from '@/components/auth/login-modal'

// ... inside the return:
      <AuthProvider>
        <Header />
        <main className="min-h-screen">{children}</main>
        <Footer />
        <LoginModal />
      </AuthProvider>
```

- [ ] **Step 5: Verify login flow**

```bash
cd C:/Projects/Zartek/Aagosh/frontend
npm run dev
```

Click "Login" in header — modal should open. Enter phone, click Send OTP, enter 123456, verify. User state should persist.

- [ ] **Step 6: Commit**

```bash
cd C:/Projects/Zartek/Aagosh
git add frontend/src/
git commit -m "feat: add OTP login modal, auth persistence, and login gate hook"
```

---

## Task 5: Homepage

**Files:**
- Create: `frontend/src/components/home/hero-search.tsx`
- Create: `frontend/src/components/home/category-grid.tsx`
- Create: `frontend/src/components/home/featured-section.tsx`
- Create: `frontend/src/components/home/banner-carousel.tsx`
- Modify: `frontend/src/app/[country]/[locale]/page.tsx`

- [ ] **Step 1: Create HeroSearch component**

`frontend/src/components/home/hero-search.tsx`:

```tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'

export function HeroSearch() {
  const t = useTranslations('home')
  const router = useRouter()
  const [query, setQuery] = useState('')

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (query.trim()) {
      router.push(`/in/en/venues?search=${encodeURIComponent(query)}`)
    }
  }

  return (
    <section className="relative bg-[var(--color-primary)] text-white py-20 px-4">
      <div className="max-w-3xl mx-auto text-center">
        <h1 className="text-3xl md:text-5xl font-bold mb-4">{t('heroTitle')}</h1>
        <p className="text-lg text-blue-100 mb-8">{t('heroSubtitle')}</p>
        <form onSubmit={handleSearch} className="flex gap-2 max-w-lg mx-auto">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('searchPlaceholder')}
            className="flex-1 px-4 py-3 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-300"
          />
          <button
            type="submit"
            className="px-6 py-3 bg-[var(--color-accent)] text-white rounded-lg hover:bg-red-600 transition font-medium"
          >
            {t('searchPlaceholder').split(',')[0]}
          </button>
        </form>
      </div>
    </section>
  )
}
```

- [ ] **Step 2: Create CategoryGrid component**

`frontend/src/components/home/category-grid.tsx`:

```tsx
import Link from 'next/link'
import type { Category } from '@/types'

interface CategoryGridProps {
  title: string
  categories: Category[]
  basePath: string
}

export function CategoryGrid({ title, categories, basePath }: CategoryGridProps) {
  if (categories.length === 0) return null

  return (
    <section className="py-12">
      <h2 className="text-2xl font-bold mb-6">{title}</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`${basePath}/${cat.slug}`}
            className="group p-4 border border-gray-200 rounded-xl hover:border-[var(--color-primary)] hover:shadow-md transition text-center"
          >
            <h3 className="font-medium text-gray-900 group-hover:text-[var(--color-primary)]">
              {cat.name}
            </h3>
            <p className="text-sm text-gray-500 mt-1">
              {cat.subcategories.length} services
            </p>
          </Link>
        ))}
      </div>
    </section>
  )
}
```

- [ ] **Step 3: Create FeaturedSection component**

`frontend/src/components/home/featured-section.tsx`:

```tsx
import Link from 'next/link'
import Image from 'next/image'
import type { VenueListItem, VendorListItem } from '@/types'

interface FeaturedSectionProps {
  title: string
  viewAllLink: string
  items: (VenueListItem | VendorListItem)[]
  type: 'venue' | 'vendor'
}

export function FeaturedSection({ title, viewAllLink, items, type }: FeaturedSectionProps) {
  if (items.length === 0) return null

  return (
    <section className="py-12">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">{title}</h2>
        <Link href={viewAllLink} className="text-[var(--color-primary)] hover:underline text-sm font-medium">
          View All
        </Link>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {items.map((item) => {
          const detailPath = type === 'venue'
            ? `/in/en/venues/${(item as VenueListItem).category_name?.toLowerCase().replace(/\s+/g, '-')}/${item.slug}`
            : `/in/en/vendors/${(item as VendorListItem).category_name?.toLowerCase().replace(/\s+/g, '-')}/${item.slug}`

          return (
            <Link key={item.id} href={detailPath} className="group">
              <div className="aspect-[4/3] bg-gray-100 rounded-xl overflow-hidden mb-3">
                {item.primary_image ? (
                  <img
                    src={item.primary_image.image}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                    No Image
                  </div>
                )}
              </div>
              <h3 className="font-medium text-gray-900 group-hover:text-[var(--color-primary)]">
                {item.title}
              </h3>
              <div className="flex items-center gap-2 mt-1 text-sm text-gray-500">
                <span>{item.city_name}</span>
                {item.rating && parseFloat(item.rating) > 0 && (
                  <>
                    <span>|</span>
                    <span className="text-yellow-500">{'★'} {item.rating}</span>
                  </>
                )}
              </div>
              {item.budget_min && (
                <p className="text-sm text-gray-600 mt-1">
                  Starting from ₹{Number(item.budget_min).toLocaleString('en-IN')}
                </p>
              )}
            </Link>
          )
        })}
      </div>
    </section>
  )
}
```

- [ ] **Step 4: Create BannerCarousel component**

`frontend/src/components/home/banner-carousel.tsx`:

```tsx
'use client'

import { useState, useEffect } from 'react'
import type { Banner } from '@/types'

export function BannerCarousel({ banners }: { banners: Banner[] }) {
  const [current, setCurrent] = useState(0)

  useEffect(() => {
    if (banners.length <= 1) return
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % banners.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [banners.length])

  if (banners.length === 0) return null

  const banner = banners[current]

  return (
    <section className="py-8">
      <div className="relative rounded-xl overflow-hidden aspect-[3/1] bg-gray-100">
        <a href={banner.link || '#'} target={banner.link ? '_blank' : undefined} rel="noopener">
          <img
            src={banner.image}
            alt={banner.title}
            className="w-full h-full object-cover"
          />
        </a>
        {banners.length > 1 && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2">
            {banners.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrent(i)}
                className={`w-2 h-2 rounded-full transition ${i === current ? 'bg-white' : 'bg-white/50'}`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
```

- [ ] **Step 5: Build the homepage**

Replace `frontend/src/app/[country]/[locale]/page.tsx`:

```tsx
import { categoryService } from '@/services/api/category-service'
import { venueService } from '@/services/api/venue-service'
import { vendorService } from '@/services/api/vendor-service'
import { bannerService } from '@/services/api/banner-service'
import { HeroSearch } from '@/components/home/hero-search'
import { CategoryGrid } from '@/components/home/category-grid'
import { FeaturedSection } from '@/components/home/featured-section'
import { BannerCarousel } from '@/components/home/banner-carousel'

export default async function HomePage() {
  const [
    venueCategories,
    vendorCategories,
    featuredVenues,
    featuredVendors,
    banners,
  ] = await Promise.all([
    categoryService.list('venue').then((r) => r.data).catch(() => []),
    categoryService.list('vendor').then((r) => r.data).catch(() => []),
    venueService.getFeatured().then((r) => r.data).catch(() => []),
    vendorService.getFeatured().then((r) => r.data).catch(() => []),
    bannerService.list().then((r) => r.data).catch(() => []),
  ])

  return (
    <>
      <HeroSearch />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <BannerCarousel banners={banners} />
        <CategoryGrid
          title="Venue Categories"
          categories={venueCategories}
          basePath="/in/en/venues"
        />
        <FeaturedSection
          title="Featured Venues"
          viewAllLink="/in/en/venues"
          items={featuredVenues}
          type="venue"
        />
        <CategoryGrid
          title="Vendor Categories"
          categories={vendorCategories}
          basePath="/in/en/vendors"
        />
        <FeaturedSection
          title="Featured Vendors"
          viewAllLink="/in/en/vendors"
          items={featuredVendors}
          type="vendor"
        />
      </div>
    </>
  )
}
```

- [ ] **Step 6: Verify homepage renders**

```bash
cd C:/Projects/Zartek/Aagosh/frontend
npm run dev
```

Visit `http://localhost:3000/in/en` — should show hero, categories (empty initially), featured sections. The page should render without errors even when the backend is not running (empty data with catch fallbacks).

- [ ] **Step 7: Commit**

```bash
cd C:/Projects/Zartek/Aagosh
git add frontend/src/
git commit -m "feat: add homepage with hero search, categories, featured sections, and banner carousel"
```

---

## Task 6: Venue Listing Page

**Files:**
- Create: `frontend/src/components/listing/listing-card.tsx`
- Create: `frontend/src/components/listing/listing-grid.tsx`
- Create: `frontend/src/components/listing/filter-sidebar.tsx`
- Create: `frontend/src/components/listing/sort-bar.tsx`
- Create: `frontend/src/components/shared/ui/pagination.tsx`
- Create: `frontend/src/app/[country]/[locale]/venues/page.tsx`
- Create: `frontend/src/app/[country]/[locale]/venues/[category]/page.tsx`

- [ ] **Step 1: Create ListingCard component**

`frontend/src/components/listing/listing-card.tsx`:

```tsx
import Link from 'next/link'
import type { VenueListItem, VendorListItem } from '@/types'

interface ListingCardProps {
  item: VenueListItem | VendorListItem
  type: 'venue' | 'vendor'
  categorySlug: string
}

export function ListingCard({ item, type, categorySlug }: ListingCardProps) {
  const basePath = type === 'venue' ? '/in/en/venues' : '/in/en/vendors'
  const href = `${basePath}/${categorySlug}/${item.slug}`

  const isVenue = type === 'venue'
  const venueItem = item as VenueListItem

  return (
    <Link href={href} className="group block border border-gray-200 rounded-xl overflow-hidden hover:shadow-lg transition">
      <div className="aspect-[4/3] bg-gray-100 overflow-hidden">
        {item.primary_image ? (
          <img
            src={item.primary_image.image}
            alt={item.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">
            No Image
          </div>
        )}
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-gray-900 group-hover:text-[var(--color-primary)] line-clamp-1">
          {item.title}
        </h3>
        <p className="text-sm text-gray-500 mt-1">{item.city_name}</p>
        <div className="flex items-center justify-between mt-2">
          <div className="text-sm text-gray-600">
            {item.budget_min && (
              <span>₹{Number(item.budget_min).toLocaleString('en-IN')}</span>
            )}
            {item.budget_min && item.budget_max && <span> - </span>}
            {item.budget_max && (
              <span>₹{Number(item.budget_max).toLocaleString('en-IN')}</span>
            )}
          </div>
          {parseFloat(item.rating) > 0 && (
            <span className="text-sm text-yellow-600 font-medium">{'★'} {item.rating}</span>
          )}
        </div>
        {isVenue && venueItem.capacity && (
          <p className="text-xs text-gray-500 mt-1">Up to {venueItem.capacity} guests</p>
        )}
        {'is_verified' in item && item.is_verified && (
          <span className="inline-block mt-2 text-xs text-green-600 bg-green-50 px-2 py-0.5 rounded-full">
            Verified
          </span>
        )}
      </div>
    </Link>
  )
}
```

- [ ] **Step 2: Create ListingGrid component**

`frontend/src/components/listing/listing-grid.tsx`:

```tsx
import type { VenueListItem, VendorListItem } from '@/types'
import { ListingCard } from './listing-card'

interface ListingGridProps {
  items: (VenueListItem | VendorListItem)[]
  type: 'venue' | 'vendor'
  categorySlug: string
}

export function ListingGrid({ items, type, categorySlug }: ListingGridProps) {
  if (items.length === 0) {
    return (
      <div className="text-center py-16 text-gray-500">
        <p className="text-lg">No results found</p>
        <p className="text-sm mt-1">Try adjusting your filters</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {items.map((item) => (
        <ListingCard key={item.id} item={item} type={type} categorySlug={categorySlug} />
      ))}
    </div>
  )
}
```

- [ ] **Step 3: Create FilterSidebar component**

`frontend/src/components/listing/filter-sidebar.tsx`:

```tsx
'use client'

import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useState } from 'react'

interface FilterConfig {
  budget?: boolean
  capacity?: boolean
  rooms?: boolean
  rating?: boolean
  verified?: boolean
}

export function FilterSidebar({ config }: { config: FilterConfig }) {
  const t = useTranslations('common')
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const [budgetMin, setBudgetMin] = useState(searchParams.get('budget_min') || '')
  const [budgetMax, setBudgetMax] = useState(searchParams.get('budget_max') || '')
  const [capacityMin, setCapacityMin] = useState(searchParams.get('capacity_min') || '')
  const [capacityMax, setCapacityMax] = useState(searchParams.get('capacity_max') || '')
  const [roomsMin, setRoomsMin] = useState(searchParams.get('rooms_min') || '')
  const [ratingMin, setRatingMin] = useState(searchParams.get('rating_min') || '')
  const [verified, setVerified] = useState(searchParams.get('is_verified') === 'true')

  const applyFilters = () => {
    const params = new URLSearchParams(searchParams.toString())
    const set = (key: string, value: string) => {
      if (value) params.set(key, value)
      else params.delete(key)
    }
    set('budget_min', budgetMin)
    set('budget_max', budgetMax)
    set('capacity_min', capacityMin)
    set('capacity_max', capacityMax)
    set('rooms_min', roomsMin)
    set('rating_min', ratingMin)
    if (config.verified) {
      if (verified) params.set('is_verified', 'true')
      else params.delete('is_verified')
    }
    params.delete('page')
    router.push(`${pathname}?${params.toString()}`)
  }

  const clearFilters = () => {
    setBudgetMin('')
    setBudgetMax('')
    setCapacityMin('')
    setCapacityMax('')
    setRoomsMin('')
    setRatingMin('')
    setVerified(false)
    router.push(pathname)
  }

  return (
    <aside className="w-full lg:w-64 shrink-0">
      <div className="sticky top-20 border border-gray-200 rounded-xl p-4 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold">{t('filters')}</h3>
          <button onClick={clearFilters} className="text-xs text-gray-500 hover:text-gray-700">
            {t('clear')}
          </button>
        </div>

        {config.budget && (
          <div>
            <label className="text-sm font-medium text-gray-700">{t('budget')}</label>
            <div className="flex gap-2 mt-1">
              <input type="number" value={budgetMin} onChange={(e) => setBudgetMin(e.target.value)} placeholder="Min" className="w-full px-2 py-1.5 border rounded text-sm" />
              <input type="number" value={budgetMax} onChange={(e) => setBudgetMax(e.target.value)} placeholder="Max" className="w-full px-2 py-1.5 border rounded text-sm" />
            </div>
          </div>
        )}

        {config.capacity && (
          <div>
            <label className="text-sm font-medium text-gray-700">{t('capacity')}</label>
            <div className="flex gap-2 mt-1">
              <input type="number" value={capacityMin} onChange={(e) => setCapacityMin(e.target.value)} placeholder="Min" className="w-full px-2 py-1.5 border rounded text-sm" />
              <input type="number" value={capacityMax} onChange={(e) => setCapacityMax(e.target.value)} placeholder="Max" className="w-full px-2 py-1.5 border rounded text-sm" />
            </div>
          </div>
        )}

        {config.rooms && (
          <div>
            <label className="text-sm font-medium text-gray-700">{t('rooms')}</label>
            <input type="number" value={roomsMin} onChange={(e) => setRoomsMin(e.target.value)} placeholder="Min rooms" className="w-full px-2 py-1.5 border rounded text-sm mt-1" />
          </div>
        )}

        {config.rating && (
          <div>
            <label className="text-sm font-medium text-gray-700">{t('rating')}</label>
            <select value={ratingMin} onChange={(e) => setRatingMin(e.target.value)} className="w-full px-2 py-1.5 border rounded text-sm mt-1">
              <option value="">Any</option>
              <option value="3">3+ stars</option>
              <option value="4">4+ stars</option>
              <option value="4.5">4.5+ stars</option>
            </select>
          </div>
        )}

        {config.verified && (
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={verified} onChange={(e) => setVerified(e.target.checked)} className="rounded" />
            {t('verified')} only
          </label>
        )}

        <button
          onClick={applyFilters}
          className="w-full py-2 bg-[var(--color-primary)] text-white rounded-lg text-sm hover:bg-[var(--color-primary-light)] transition"
        >
          {t('apply')}
        </button>
      </div>
    </aside>
  )
}
```

- [ ] **Step 4: Create SortBar component**

`frontend/src/components/listing/sort-bar.tsx`:

```tsx
'use client'

import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import { useTranslations } from 'next-intl'

export function SortBar({ count }: { count: number }) {
  const t = useTranslations('common')
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const currentSort = searchParams.get('ordering') || ''

  const handleSort = (ordering: string) => {
    const params = new URLSearchParams(searchParams.toString())
    if (ordering) params.set('ordering', ordering)
    else params.delete('ordering')
    params.delete('page')
    router.push(`${pathname}?${params.toString()}`)
  }

  return (
    <div className="flex items-center justify-between mb-6">
      <p className="text-sm text-gray-500">{count} results</p>
      <div className="flex items-center gap-2">
        <span className="text-sm text-gray-600">{t('sortBy')}:</span>
        <select
          value={currentSort}
          onChange={(e) => handleSort(e.target.value)}
          className="px-2 py-1 border rounded text-sm"
        >
          <option value="">Default</option>
          <option value="-rating">{t('rating')}</option>
          <option value="-created_at">{t('newest')}</option>
          <option value="budget_min">Price: Low to High</option>
          <option value="-budget_min">Price: High to Low</option>
        </select>
      </div>
    </div>
  )
}
```

- [ ] **Step 5: Create Pagination component**

`frontend/src/components/shared/ui/pagination.tsx`:

```tsx
'use client'

import { useRouter, useSearchParams, usePathname } from 'next/navigation'

interface PaginationProps {
  count: number
  pageSize?: number
}

export function Pagination({ count, pageSize = 20 }: PaginationProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const currentPage = Number(searchParams.get('page') || 1)
  const totalPages = Math.ceil(count / pageSize)

  if (totalPages <= 1) return null

  const goToPage = (page: number) => {
    const params = new URLSearchParams(searchParams.toString())
    if (page > 1) params.set('page', String(page))
    else params.delete('page')
    router.push(`${pathname}?${params.toString()}`)
  }

  return (
    <div className="flex items-center justify-center gap-2 mt-8">
      <button
        onClick={() => goToPage(currentPage - 1)}
        disabled={currentPage <= 1}
        className="px-3 py-1.5 border rounded text-sm disabled:opacity-30"
      >
        Previous
      </button>
      <span className="text-sm text-gray-600">
        Page {currentPage} of {totalPages}
      </span>
      <button
        onClick={() => goToPage(currentPage + 1)}
        disabled={currentPage >= totalPages}
        className="px-3 py-1.5 border rounded text-sm disabled:opacity-30"
      >
        Next
      </button>
    </div>
  )
}
```

- [ ] **Step 6: Create venue listing page (all venues)**

`frontend/src/app/[country]/[locale]/venues/page.tsx`:

```tsx
import type { Metadata } from 'next'
import { venueService, type VenueFilters } from '@/services/api/venue-service'
import { ListingGrid } from '@/components/listing/listing-grid'
import { FilterSidebar } from '@/components/listing/filter-sidebar'
import { SortBar } from '@/components/listing/sort-bar'
import { Pagination } from '@/components/shared/ui/pagination'

export const metadata: Metadata = {
  title: 'Venues | EZvenues',
  description: 'Find the best venues for your event — wedding halls, banquet halls, resorts and more.',
}

export default async function VenuesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string>>
}) {
  const params = await searchParams
  const filters: VenueFilters = {
    search: params.search,
    budget_min: params.budget_min ? Number(params.budget_min) : undefined,
    budget_max: params.budget_max ? Number(params.budget_max) : undefined,
    capacity_min: params.capacity_min ? Number(params.capacity_min) : undefined,
    capacity_max: params.capacity_max ? Number(params.capacity_max) : undefined,
    rooms_min: params.rooms_min ? Number(params.rooms_min) : undefined,
    rating_min: params.rating_min ? Number(params.rating_min) : undefined,
    ordering: params.ordering,
    page: params.page ? Number(params.page) : undefined,
  }

  const { data } = await venueService.list(filters).catch(() => ({
    data: { count: 0, next: null, previous: null, results: [] },
  }))

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold mb-6">Venues</h1>
      <div className="flex flex-col lg:flex-row gap-8">
        <FilterSidebar config={{ budget: true, capacity: true, rooms: true, rating: true }} />
        <div className="flex-1">
          <SortBar count={data.count} />
          <ListingGrid items={data.results} type="venue" categorySlug="all" />
          <Pagination count={data.count} />
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 7: Create venue listing by category page**

`frontend/src/app/[country]/[locale]/venues/[category]/page.tsx`:

```tsx
import type { Metadata } from 'next'
import { venueService, type VenueFilters } from '@/services/api/venue-service'
import { ListingGrid } from '@/components/listing/listing-grid'
import { FilterSidebar } from '@/components/listing/filter-sidebar'
import { SortBar } from '@/components/listing/sort-bar'
import { Pagination } from '@/components/shared/ui/pagination'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>
}): Promise<Metadata> {
  const { category } = await params
  const title = category.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
  return {
    title: `${title} | EZvenues`,
    description: `Find the best ${title.toLowerCase()} for your event. Compare prices, capacity, and reviews.`,
  }
}

export default async function VenueCategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ category: string }>
  searchParams: Promise<Record<string, string>>
}) {
  const { category } = await params
  const sp = await searchParams

  const filters: VenueFilters = {
    category,
    search: sp.search,
    budget_min: sp.budget_min ? Number(sp.budget_min) : undefined,
    budget_max: sp.budget_max ? Number(sp.budget_max) : undefined,
    capacity_min: sp.capacity_min ? Number(sp.capacity_min) : undefined,
    capacity_max: sp.capacity_max ? Number(sp.capacity_max) : undefined,
    rooms_min: sp.rooms_min ? Number(sp.rooms_min) : undefined,
    rating_min: sp.rating_min ? Number(sp.rating_min) : undefined,
    ordering: sp.ordering,
    page: sp.page ? Number(sp.page) : undefined,
  }

  const { data } = await venueService.list(filters).catch(() => ({
    data: { count: 0, next: null, previous: null, results: [] },
  }))

  const title = category.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold mb-6">{title}</h1>
      <div className="flex flex-col lg:flex-row gap-8">
        <FilterSidebar config={{ budget: true, capacity: true, rooms: true, rating: true }} />
        <div className="flex-1">
          <SortBar count={data.count} />
          <ListingGrid items={data.results} type="venue" categorySlug={category} />
          <Pagination count={data.count} />
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 8: Verify venue pages**

```bash
cd C:/Projects/Zartek/Aagosh/frontend
npm run dev
```

Visit `http://localhost:3000/in/en/venues` — should show listing page with filters and empty grid.

- [ ] **Step 9: Commit**

```bash
cd C:/Projects/Zartek/Aagosh
git add frontend/src/
git commit -m "feat: add venue listing pages with filters, sorting, and pagination"
```

---

## Task 7: Vendor Listing Page

**Files:**
- Create: `frontend/src/app/[country]/[locale]/vendors/page.tsx`
- Create: `frontend/src/app/[country]/[locale]/vendors/[category]/page.tsx`

- [ ] **Step 1: Create vendor listing page (all vendors)**

`frontend/src/app/[country]/[locale]/vendors/page.tsx`:

```tsx
import type { Metadata } from 'next'
import { vendorService, type VendorFilters } from '@/services/api/vendor-service'
import { ListingGrid } from '@/components/listing/listing-grid'
import { FilterSidebar } from '@/components/listing/filter-sidebar'
import { SortBar } from '@/components/listing/sort-bar'
import { Pagination } from '@/components/shared/ui/pagination'

export const metadata: Metadata = {
  title: 'Vendors | EZvenues',
  description: 'Find the best vendors for your event — photographers, caterers, decorators and more.',
}

export default async function VendorsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string>>
}) {
  const params = await searchParams
  const filters: VendorFilters = {
    search: params.search,
    budget_min: params.budget_min ? Number(params.budget_min) : undefined,
    budget_max: params.budget_max ? Number(params.budget_max) : undefined,
    rating_min: params.rating_min ? Number(params.rating_min) : undefined,
    is_verified: params.is_verified === 'true' ? true : undefined,
    ordering: params.ordering,
    page: params.page ? Number(params.page) : undefined,
  }

  const { data } = await vendorService.list(filters).catch(() => ({
    data: { count: 0, next: null, previous: null, results: [] },
  }))

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold mb-6">Vendors</h1>
      <div className="flex flex-col lg:flex-row gap-8">
        <FilterSidebar config={{ budget: true, rating: true, verified: true }} />
        <div className="flex-1">
          <SortBar count={data.count} />
          <ListingGrid items={data.results} type="vendor" categorySlug="all" />
          <Pagination count={data.count} />
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Create vendor listing by category page**

`frontend/src/app/[country]/[locale]/vendors/[category]/page.tsx`:

```tsx
import type { Metadata } from 'next'
import { vendorService, type VendorFilters } from '@/services/api/vendor-service'
import { ListingGrid } from '@/components/listing/listing-grid'
import { FilterSidebar } from '@/components/listing/filter-sidebar'
import { SortBar } from '@/components/listing/sort-bar'
import { Pagination } from '@/components/shared/ui/pagination'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>
}): Promise<Metadata> {
  const { category } = await params
  const title = category.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
  return {
    title: `${title} | EZvenues`,
    description: `Find the best ${title.toLowerCase()} for your event. Compare prices and reviews.`,
  }
}

export default async function VendorCategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ category: string }>
  searchParams: Promise<Record<string, string>>
}) {
  const { category } = await params
  const sp = await searchParams

  const filters: VendorFilters = {
    category,
    search: sp.search,
    budget_min: sp.budget_min ? Number(sp.budget_min) : undefined,
    budget_max: sp.budget_max ? Number(sp.budget_max) : undefined,
    rating_min: sp.rating_min ? Number(sp.rating_min) : undefined,
    is_verified: sp.is_verified === 'true' ? true : undefined,
    ordering: sp.ordering,
    page: sp.page ? Number(sp.page) : undefined,
  }

  const { data } = await vendorService.list(filters).catch(() => ({
    data: { count: 0, next: null, previous: null, results: [] },
  }))

  const title = category.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold mb-6">{title}</h1>
      <div className="flex flex-col lg:flex-row gap-8">
        <FilterSidebar config={{ budget: true, rating: true, verified: true }} />
        <div className="flex-1">
          <SortBar count={data.count} />
          <ListingGrid items={data.results} type="vendor" categorySlug={category} />
          <Pagination count={data.count} />
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Verify vendor pages**

```bash
cd C:/Projects/Zartek/Aagosh/frontend
npm run dev
```

Visit `http://localhost:3000/in/en/vendors` — should show listing page with vendor-specific filters (budget, rating, verified).

- [ ] **Step 4: Commit**

```bash
cd C:/Projects/Zartek/Aagosh
git add frontend/src/app/
git commit -m "feat: add vendor listing pages with filters, sorting, and pagination"
```

---

## Task 8: Detail Pages (Venue & Vendor)

**Files:**
- Create: `frontend/src/components/detail/detail-header.tsx`
- Create: `frontend/src/components/detail/contact-section.tsx`
- Create: `frontend/src/components/detail/concierge-modal.tsx`
- Create: `frontend/src/components/detail/related-listings.tsx`
- Create: `frontend/src/components/shared/ui/image-gallery.tsx`
- Create: `frontend/src/app/[country]/[locale]/venues/[category]/[slug]/page.tsx`
- Create: `frontend/src/app/[country]/[locale]/vendors/[category]/[slug]/page.tsx`
- Create: `frontend/src/utils/seo.ts`

- [ ] **Step 1: Create ImageGallery component**

`frontend/src/components/shared/ui/image-gallery.tsx`:

```tsx
'use client'

import { useState } from 'react'

interface ImageGalleryProps {
  images: { id: number; image: string; is_primary: boolean; order: number }[]
  alt: string
}

export function ImageGallery({ images, alt }: ImageGalleryProps) {
  const [selected, setSelected] = useState(0)

  if (images.length === 0) {
    return (
      <div className="aspect-[16/9] bg-gray-100 rounded-xl flex items-center justify-center text-gray-400">
        No Images
      </div>
    )
  }

  return (
    <div>
      <div className="aspect-[16/9] bg-gray-100 rounded-xl overflow-hidden mb-3">
        <img
          src={images[selected].image}
          alt={`${alt} - Image ${selected + 1}`}
          className="w-full h-full object-cover"
        />
      </div>
      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-2">
          {images.map((img, i) => (
            <button
              key={img.id}
              onClick={() => setSelected(i)}
              className={`shrink-0 w-20 h-16 rounded-lg overflow-hidden border-2 ${i === selected ? 'border-[var(--color-primary)]' : 'border-transparent'}`}
            >
              <img src={img.image} alt="" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 2: Create ContactSection component**

`frontend/src/components/detail/contact-section.tsx`:

```tsx
'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { useLoginGate } from '@/hooks/use-login-gate'
import { useAuth } from '@/hooks/use-auth'
import { leadService } from '@/services/api/lead-service'
import type { VenueDetail, VendorDetail } from '@/types'

interface ContactSectionProps {
  listing: VenueDetail | VendorDetail
  type: 'venue' | 'vendor'
  onConciergeClick: () => void
}

export function ContactSection({ listing, type, onConciergeClick }: ContactSectionProps) {
  const t = useTranslations('common')
  const { withAuth, isAuthenticated } = useLoginGate()
  const { user } = useAuth()
  const [contactRevealed, setContactRevealed] = useState(false)
  const [contact, setContact] = useState(listing.contact)

  const revealContact = async (method: 'call' | 'whatsapp') => {
    withAuth(async () => {
      if (!contactRevealed) {
        try {
          // Re-fetch with auth to get contact info
          const mod = type === 'venue'
            ? await import('@/services/api/venue-service')
            : await import('@/services/api/vendor-service')
          const service = type === 'venue' ? mod.venueService : mod.vendorService
          const { data } = await service.getBySlugAuth(listing.slug)
          setContact(data.contact)
          setContactRevealed(true)

          // Log lead
          await leadService.create({
            [type]: listing.id,
            method,
          })
        } catch {}
      }
    })
  }

  if (isAuthenticated && contact) {
    return (
      <div className="border border-gray-200 rounded-xl p-5 space-y-3">
        <h3 className="font-semibold">Contact Details</h3>
        {contact.phone && (
          <a href={`tel:${contact.phone}`} className="flex items-center gap-2 text-[var(--color-primary)] hover:underline">
            <span>📞</span> {contact.phone}
          </a>
        )}
        {contact.whatsapp && (
          <a
            href={`https://wa.me/${contact.whatsapp.replace(/[^0-9]/g, '')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-green-600 hover:underline"
          >
            <span>💬</span> WhatsApp: {contact.whatsapp}
          </a>
        )}
        <button
          onClick={onConciergeClick}
          className="w-full py-2.5 bg-[var(--color-accent)] text-white rounded-lg hover:bg-red-600 transition font-medium text-sm"
        >
          {t('getLowestRate')}
        </button>
      </div>
    )
  }

  return (
    <div className="border border-gray-200 rounded-xl p-5 space-y-3">
      <h3 className="font-semibold">Contact</h3>
      <button
        onClick={() => revealContact('call')}
        className="w-full py-2.5 bg-[var(--color-primary)] text-white rounded-lg hover:bg-[var(--color-primary-light)] transition text-sm"
      >
        📞 {t('call')}
      </button>
      <button
        onClick={() => revealContact('whatsapp')}
        className="w-full py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition text-sm"
      >
        💬 {t('whatsapp')}
      </button>
      <button
        onClick={() => withAuth(onConciergeClick)}
        className="w-full py-2.5 bg-[var(--color-accent)] text-white rounded-lg hover:bg-red-600 transition font-medium text-sm"
      >
        {t('getLowestRate')}
      </button>
    </div>
  )
}
```

- [ ] **Step 3: Create ConciergeModal component**

`frontend/src/components/detail/concierge-modal.tsx`:

```tsx
'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { leadService } from '@/services/api/lead-service'

interface ConciergeModalProps {
  isOpen: boolean
  onClose: () => void
  listingId: number
  listingType: 'venue' | 'vendor'
  listingTitle: string
}

export function ConciergeModal({ isOpen, onClose, listingId, listingType, listingTitle }: ConciergeModalProps) {
  const t = useTranslations('concierge')
  const [requirements, setRequirements] = useState('')
  const [eventDate, setEventDate] = useState('')
  const [guestCount, setGuestCount] = useState('')
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  if (!isOpen) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!requirements.trim()) return
    setLoading(true)
    try {
      await leadService.create({
        [listingType]: listingId,
        method: 'concierge',
        requirements,
        event_date: eventDate || undefined,
        guest_count: guestCount ? Number(guestCount) : undefined,
      })
      setSubmitted(true)
    } catch {}
    setLoading(false)
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white rounded-xl p-6 w-full max-w-md mx-4 shadow-xl">
        <button onClick={onClose} className="absolute top-3 right-3 text-gray-400 hover:text-gray-600">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {submitted ? (
          <div className="text-center py-6">
            <div className="text-4xl mb-3">✓</div>
            <h3 className="text-lg font-bold">Request Submitted!</h3>
            <p className="text-sm text-gray-500 mt-2">Our team will contact you with the best deals for {listingTitle}.</p>
            <button onClick={onClose} className="mt-4 px-4 py-2 bg-[var(--color-primary)] text-white rounded-lg text-sm">
              Done
            </button>
          </div>
        ) : (
          <>
            <h2 className="text-lg font-bold mb-1">{t('title')}</h2>
            <p className="text-sm text-gray-500 mb-4">{t('description')}</p>
            <form onSubmit={handleSubmit} className="space-y-3">
              <textarea
                value={requirements}
                onChange={(e) => setRequirements(e.target.value)}
                placeholder={t('requirementsPlaceholder')}
                rows={3}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
              />
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-gray-600">{t('eventDate')}</label>
                  <input
                    type="date"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-600">{t('guestCount')}</label>
                  <input
                    type="number"
                    value={guestCount}
                    onChange={(e) => setGuestCount(e.target.value)}
                    placeholder="e.g. 200"
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={loading || !requirements.trim()}
                className="w-full py-2.5 bg-[var(--color-accent)] text-white rounded-lg hover:bg-red-600 disabled:opacity-50 transition font-medium text-sm"
              >
                {loading ? '...' : t('submit')}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Create RelatedListings component**

`frontend/src/components/detail/related-listings.tsx`:

```tsx
import Link from 'next/link'
import type { VenueListItem, VendorListItem } from '@/types'

interface RelatedListingsProps {
  title: string
  items: (VenueListItem | VendorListItem)[]
  type: 'venue' | 'vendor'
  categorySlug: string
}

export function RelatedListings({ title, items, type, categorySlug }: RelatedListingsProps) {
  if (items.length === 0) return null

  const basePath = type === 'venue' ? '/in/en/venues' : '/in/en/vendors'

  return (
    <section className="mt-12">
      <h2 className="text-xl font-bold mb-4">{title}</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.slice(0, 6).map((item) => (
          <Link
            key={item.id}
            href={`${basePath}/${categorySlug}/${item.slug}`}
            className="flex gap-3 p-3 border border-gray-200 rounded-lg hover:shadow-md transition"
          >
            <div className="w-20 h-16 bg-gray-100 rounded overflow-hidden shrink-0">
              {item.primary_image ? (
                <img src={item.primary_image.image} alt={item.title} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-xs text-gray-400">No img</div>
              )}
            </div>
            <div className="min-w-0">
              <h3 className="font-medium text-sm line-clamp-1">{item.title}</h3>
              <p className="text-xs text-gray-500">{item.city_name}</p>
              {parseFloat(item.rating) > 0 && (
                <span className="text-xs text-yellow-600">{'★'} {item.rating}</span>
              )}
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}
```

- [ ] **Step 5: Create SEO utility**

`frontend/src/utils/seo.ts`:

```typescript
import type { VenueDetail, VendorDetail } from '@/types'

export function generateListingJsonLd(listing: VenueDetail | VendorDetail, type: 'venue' | 'vendor') {
  return {
    '@context': 'https://schema.org',
    '@type': type === 'venue' ? 'EventVenue' : 'LocalBusiness',
    name: listing.title,
    description: listing.description,
    address: {
      '@type': 'PostalAddress',
      addressLocality: listing.city_name,
    },
    ...(listing.images.length > 0 && {
      image: listing.images.map((img) => img.image),
    }),
    ...(parseFloat(listing.rating) > 0 && {
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: listing.rating,
        bestRating: '5',
      },
    }),
  }
}
```

- [ ] **Step 6: Create venue detail page**

`frontend/src/app/[country]/[locale]/venues/[category]/[slug]/page.tsx`:

```tsx
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { venueService } from '@/services/api/venue-service'
import { generateListingJsonLd } from '@/utils/seo'
import { ImageGallery } from '@/components/shared/ui/image-gallery'
import { VenueDetailClient } from './client'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  try {
    const { data: venue } = await venueService.getBySlug(slug)
    return {
      title: `${venue.title} | EZvenues`,
      description: venue.description?.slice(0, 160) || `${venue.title} — ${venue.city_name}`,
    }
  } catch {
    return { title: 'Venue Not Found' }
  }
}

export default async function VenueDetailPage({
  params,
}: {
  params: Promise<{ category: string; slug: string }>
}) {
  const { category, slug } = await params

  let venue
  try {
    const res = await venueService.getBySlug(slug)
    venue = res.data
  } catch {
    notFound()
  }

  // Fetch related venues
  let related: typeof venue extends undefined ? never : typeof venue[] = []
  try {
    const res = await venueService.list({ category, page: 1 })
    related = res.data.results.filter((v) => v.slug !== slug).slice(0, 6)
  } catch {}

  const jsonLd = generateListingJsonLd(venue, 'venue')

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <ImageGallery images={venue.images} alt={venue.title} />
            <h1 className="text-2xl font-bold mt-6">{venue.title}</h1>
            <p className="text-gray-500 mt-1">{venue.city_name} | {venue.category_name}</p>

            <div className="flex flex-wrap gap-4 mt-4 text-sm text-gray-600">
              {venue.capacity && <span>👥 Up to {venue.capacity} guests</span>}
              {venue.rooms_available && <span>🛏️ {venue.rooms_available} rooms</span>}
              {venue.budget_min && (
                <span>💰 ₹{Number(venue.budget_min).toLocaleString('en-IN')}
                  {venue.budget_max && ` - ₹${Number(venue.budget_max).toLocaleString('en-IN')}`}
                </span>
              )}
              {parseFloat(venue.rating) > 0 && (
                <span className="text-yellow-600">{'★'} {venue.rating}</span>
              )}
            </div>

            {venue.description && (
              <div className="mt-6">
                <h2 className="text-lg font-semibold mb-2">About</h2>
                <p className="text-gray-700 whitespace-pre-line">{venue.description}</p>
              </div>
            )}

            {venue.amenities.length > 0 && (
              <div className="mt-6">
                <h2 className="text-lg font-semibold mb-2">Amenities</h2>
                <div className="flex flex-wrap gap-2">
                  {venue.amenities.map((a, i) => (
                    <span key={i} className="px-3 py-1 bg-gray-100 rounded-full text-sm">{a}</span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div>
            <VenueDetailClient venue={venue} category={category} related={related} />
          </div>
        </div>
      </div>
    </>
  )
}
```

Create the client component:

`frontend/src/app/[country]/[locale]/venues/[category]/[slug]/client.tsx`:

```tsx
'use client'

import { useState } from 'react'
import { ContactSection } from '@/components/detail/contact-section'
import { ConciergeModal } from '@/components/detail/concierge-modal'
import { RelatedListings } from '@/components/detail/related-listings'
import type { VenueDetail, VenueListItem } from '@/types'

interface VenueDetailClientProps {
  venue: VenueDetail
  category: string
  related: VenueListItem[]
}

export function VenueDetailClient({ venue, category, related }: VenueDetailClientProps) {
  const [conciergeOpen, setConciergeOpen] = useState(false)

  return (
    <>
      <ContactSection
        listing={venue}
        type="venue"
        onConciergeClick={() => setConciergeOpen(true)}
      />
      <div className="lg:hidden">
        <RelatedListings title="Similar Venues" items={related} type="venue" categorySlug={category} />
      </div>
      <div className="hidden lg:block mt-8">
        <RelatedListings title="Similar Venues" items={related} type="venue" categorySlug={category} />
      </div>
      <ConciergeModal
        isOpen={conciergeOpen}
        onClose={() => setConciergeOpen(false)}
        listingId={venue.id}
        listingType="venue"
        listingTitle={venue.title}
      />
    </>
  )
}
```

- [ ] **Step 7: Create vendor detail page**

`frontend/src/app/[country]/[locale]/vendors/[category]/[slug]/page.tsx`:

```tsx
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { vendorService } from '@/services/api/vendor-service'
import { generateListingJsonLd } from '@/utils/seo'
import { ImageGallery } from '@/components/shared/ui/image-gallery'
import { VendorDetailClient } from './client'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  try {
    const { data: vendor } = await vendorService.getBySlug(slug)
    return {
      title: `${vendor.title} | EZvenues`,
      description: vendor.description?.slice(0, 160) || `${vendor.title} — ${vendor.city_name}`,
    }
  } catch {
    return { title: 'Vendor Not Found' }
  }
}

export default async function VendorDetailPage({
  params,
}: {
  params: Promise<{ category: string; slug: string }>
}) {
  const { category, slug } = await params

  let vendor
  try {
    const res = await vendorService.getBySlug(slug)
    vendor = res.data
  } catch {
    notFound()
  }

  let related: typeof vendor extends undefined ? never : typeof vendor[] = []
  try {
    const res = await vendorService.list({ category, page: 1 })
    related = res.data.results.filter((v) => v.slug !== slug).slice(0, 6)
  } catch {}

  const jsonLd = generateListingJsonLd(vendor, 'vendor')

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <ImageGallery images={vendor.images} alt={vendor.title} />
            <h1 className="text-2xl font-bold mt-6">{vendor.title}</h1>
            <p className="text-gray-500 mt-1">{vendor.city_name} | {vendor.category_name}</p>

            <div className="flex flex-wrap gap-4 mt-4 text-sm text-gray-600">
              {vendor.budget_min && (
                <span>💰 ₹{Number(vendor.budget_min).toLocaleString('en-IN')}
                  {vendor.budget_max && ` - ₹${Number(vendor.budget_max).toLocaleString('en-IN')}`}
                </span>
              )}
              {parseFloat(vendor.rating) > 0 && (
                <span className="text-yellow-600">{'★'} {vendor.rating}</span>
              )}
              {vendor.is_verified && (
                <span className="text-green-600 bg-green-50 px-2 py-0.5 rounded-full">Verified</span>
              )}
            </div>

            {vendor.description && (
              <div className="mt-6">
                <h2 className="text-lg font-semibold mb-2">About</h2>
                <p className="text-gray-700 whitespace-pre-line">{vendor.description}</p>
              </div>
            )}

            {vendor.services_offered.length > 0 && (
              <div className="mt-6">
                <h2 className="text-lg font-semibold mb-2">Services Offered</h2>
                <div className="flex flex-wrap gap-2">
                  {vendor.services_offered.map((s, i) => (
                    <span key={i} className="px-3 py-1 bg-gray-100 rounded-full text-sm">{s}</span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div>
            <VendorDetailClient vendor={vendor} category={category} related={related} />
          </div>
        </div>
      </div>
    </>
  )
}
```

Create the client component:

`frontend/src/app/[country]/[locale]/vendors/[category]/[slug]/client.tsx`:

```tsx
'use client'

import { useState } from 'react'
import { ContactSection } from '@/components/detail/contact-section'
import { ConciergeModal } from '@/components/detail/concierge-modal'
import { RelatedListings } from '@/components/detail/related-listings'
import type { VendorDetail, VendorListItem } from '@/types'

interface VendorDetailClientProps {
  vendor: VendorDetail
  category: string
  related: VendorListItem[]
}

export function VendorDetailClient({ vendor, category, related }: VendorDetailClientProps) {
  const [conciergeOpen, setConciergeOpen] = useState(false)

  return (
    <>
      <ContactSection
        listing={vendor}
        type="vendor"
        onConciergeClick={() => setConciergeOpen(true)}
      />
      <div className="lg:hidden">
        <RelatedListings title="Similar Vendors" items={related} type="vendor" categorySlug={category} />
      </div>
      <div className="hidden lg:block mt-8">
        <RelatedListings title="Similar Vendors" items={related} type="vendor" categorySlug={category} />
      </div>
      <ConciergeModal
        isOpen={conciergeOpen}
        onClose={() => setConciergeOpen(false)}
        listingId={vendor.id}
        listingType="vendor"
        listingTitle={vendor.title}
      />
    </>
  )
}
```

- [ ] **Step 8: Verify detail pages**

```bash
cd C:/Projects/Zartek/Aagosh/frontend
npm run dev
```

The detail pages will 404 without real data. Verify no build errors with:

```bash
npm run build
```

- [ ] **Step 9: Commit**

```bash
cd C:/Projects/Zartek/Aagosh
git add frontend/src/
git commit -m "feat: add venue and vendor detail pages with gallery, contact, concierge, and SEO"
```

---

## Task 9: Build Verification & Final Polish

**Files:**
- Modify: various files for build fixes

- [ ] **Step 1: Run build and fix any TypeScript/lint errors**

```bash
cd C:/Projects/Zartek/Aagosh/frontend
npm run build
```

Fix any errors that appear. Common issues:
- Missing type imports
- Async component issues
- next-intl configuration mismatches

- [ ] **Step 2: Verify all routes work**

Start dev server and manually check:
- `/` — redirects to `/in/en`
- `/in/en` — homepage loads
- `/in/en/venues` — venue listing
- `/in/en/vendors` — vendor listing
- Login modal opens and closes
- Header/footer render on all pages

- [ ] **Step 3: Commit any fixes**

```bash
cd C:/Projects/Zartek/Aagosh
git add frontend/
git commit -m "fix: resolve build errors and polish frontend"
```

---

## Route Summary

| Route | Page | Data Source |
|-------|------|-------------|
| `/` | Redirect to `/in/en` | — |
| `/in/en` | Homepage | categories, featured venues/vendors, banners (SSR) |
| `/in/en/venues` | All venues listing | venues list with filters (SSR) |
| `/in/en/venues/[category]` | Venue category listing | venues filtered by category (SSR) |
| `/in/en/venues/[category]/[slug]` | Venue detail | venue detail + related (SSR) |
| `/in/en/vendors` | All vendors listing | vendors list with filters (SSR) |
| `/in/en/vendors/[category]` | Vendor category listing | vendors filtered by category (SSR) |
| `/in/en/vendors/[category]/[slug]` | Vendor detail | vendor detail + related (SSR) |

## Component Summary

| Component | Type | Purpose |
|-----------|------|---------|
| Header | Client | Navigation, login button, mobile menu |
| Footer | Server | Static footer |
| LoginModal | Client | OTP auth flow |
| HeroSearch | Client | Homepage search bar |
| CategoryGrid | Server | Category browsing grid |
| FeaturedSection | Server | Featured venue/vendor cards |
| BannerCarousel | Client | Auto-rotating banner slider |
| FilterSidebar | Client | Budget/capacity/rating filters |
| SortBar | Client | Sort dropdown |
| Pagination | Client | Page navigation |
| ListingCard | Server | Individual listing card |
| ListingGrid | Server | Grid of listing cards |
| ImageGallery | Client | Image viewer with thumbnails |
| ContactSection | Client | Contact reveal with login gate |
| ConciergeModal | Client | Concierge request form |
| RelatedListings | Server | Related/similar listings |
