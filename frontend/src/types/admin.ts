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
  capacity?: number | null
  rooms_available?: number | null
  amenities?: string[]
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
