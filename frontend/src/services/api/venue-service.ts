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
  is_featured?: boolean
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

  getBySlugAuth: (slug: string) =>
    apiClient.get<VenueDetail>(`/venues/${slug}/`),
}
