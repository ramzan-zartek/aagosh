import apiClient from './axios-client'
import type { PaginatedResponse } from '@/types'
import type { VendorListing, VendorListingCreate } from '@/types/vendor-portal'

export const vendorPortalService = {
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
