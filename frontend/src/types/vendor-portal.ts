import type { VendorImage } from './index'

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
  capacity?: number | null
  rooms_available?: number | null
  amenities?: string[]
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
  capacity?: number | null
  rooms_available?: number | null
  amenities?: string[]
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
