import apiClient from './axios-client'
import type { PaginatedResponse } from '@/types'
import type {
  AdminStats, AdminUser, AdminVendorAccount, AdminListing,
  AdminLead, AdminBanner, AdminCity, AdminCategory, AdminSubCategory,
} from '@/types/admin'

export const adminService = {
  getStats: () => apiClient.get<AdminStats>('/admin/dashboard/stats/'),

  listUsers: (params?: { search?: string; page?: number }) =>
    apiClient.get<PaginatedResponse<AdminUser>>('/users/', { params }),

  listVendorAccounts: (params?: { is_approved?: boolean; is_active?: boolean; search?: string; page?: number }) =>
    apiClient.get<PaginatedResponse<AdminVendorAccount>>('/admin/vendor-accounts/', { params }),
  approveVendor: (id: number) => apiClient.post<AdminVendorAccount>(`/admin/vendor-accounts/${id}/approve/`),
  rejectVendor: (id: number) => apiClient.post<AdminVendorAccount>(`/admin/vendor-accounts/${id}/reject/`),

  listVenues: (params?: { status?: string; category?: string; city?: string; search?: string; page?: number }) =>
    apiClient.get<PaginatedResponse<AdminListing>>('/admin/venues/', { params }),
  getVenue: (id: number) => apiClient.get<AdminListing>(`/admin/venues/${id}/`),
  updateVenue: (id: number, data: Partial<AdminListing>) => apiClient.patch<AdminListing>(`/admin/venues/${id}/`, data),
  approveVenue: (id: number) => apiClient.post<AdminListing>(`/admin/venues/${id}/approve/`),
  rejectVenue: (id: number, reason: string) => apiClient.post<AdminListing>(`/admin/venues/${id}/reject/`, { reason }),

  listVendorListings: (params?: { status?: string; category?: string; city?: string; search?: string; page?: number }) =>
    apiClient.get<PaginatedResponse<AdminListing>>('/admin/vendors/', { params }),
  getVendorListing: (id: number) => apiClient.get<AdminListing>(`/admin/vendors/${id}/`),
  updateVendorListing: (id: number, data: Partial<AdminListing>) => apiClient.patch<AdminListing>(`/admin/vendors/${id}/`, data),
  approveVendorListing: (id: number) => apiClient.post<AdminListing>(`/admin/vendors/${id}/approve/`),
  rejectVendorListing: (id: number, reason: string) => apiClient.post<AdminListing>(`/admin/vendors/${id}/reject/`, { reason }),

  listLeads: (params?: { method?: string; status?: string; search?: string; page?: number }) =>
    apiClient.get<PaginatedResponse<AdminLead>>('/admin/leads/', { params }),
  getLead: (id: number) => apiClient.get<AdminLead>(`/admin/leads/${id}/`),
  updateLead: (id: number, data: { status?: string; notes?: string }) => apiClient.patch<AdminLead>(`/admin/leads/${id}/`, data),

  listBanners: () => apiClient.get<PaginatedResponse<AdminBanner>>('/admin/banners/'),
  createBanner: (data: FormData) => apiClient.post<AdminBanner>('/admin/banners/', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  updateBanner: (id: number, data: Partial<AdminBanner>) => apiClient.patch<AdminBanner>(`/admin/banners/${id}/`, data),
  deleteBanner: (id: number) => apiClient.delete(`/admin/banners/${id}/`),

  listCities: () => apiClient.get<PaginatedResponse<AdminCity>>('/cities/'),
  createCity: (data: { name: string; slug: string; is_active?: boolean; order?: number }) => apiClient.post<AdminCity>('/cities/', data),
  updateCity: (slug: string, data: Partial<AdminCity>) => apiClient.patch<AdminCity>(`/cities/${slug}/`, data),
  deleteCity: (slug: string) => apiClient.delete(`/cities/${slug}/`),

  listCategories: (type?: 'venue' | 'vendor') => apiClient.get<PaginatedResponse<AdminCategory>>('/categories/', { params: type ? { type } : undefined }),
  createCategory: (data: { name: string; slug: string; type: string; order?: number; is_active?: boolean }) => apiClient.post<AdminCategory>('/categories/', data),
  updateCategory: (slug: string, data: Partial<AdminCategory>) => apiClient.patch<AdminCategory>(`/categories/${slug}/`, data),
  deleteCategory: (slug: string) => apiClient.delete(`/categories/${slug}/`),

  createSubCategory: (data: { category: number; name: string; slug: string; order?: number; is_active?: boolean }) => apiClient.post<AdminSubCategory>('/subcategories/', data),
  updateSubCategory: (id: number, data: Partial<AdminSubCategory>) => apiClient.patch<AdminSubCategory>(`/subcategories/${id}/`, data),
  deleteSubCategory: (id: number) => apiClient.delete(`/subcategories/${id}/`),
}
