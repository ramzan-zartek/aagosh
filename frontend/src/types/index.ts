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
  contact: { phone: string; whatsapp: string; email: string } | null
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
  contact: { phone: string; whatsapp: string; email: string } | null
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
