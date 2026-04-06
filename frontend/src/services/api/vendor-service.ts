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
