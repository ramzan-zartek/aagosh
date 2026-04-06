import apiClient from './axios-client'
import type { PaginatedResponse } from '@/types'
import type { VendorLeadItem, VendorLeadDetail } from '@/types/vendor-portal'

export const vendorLeadService = {
  list: (page?: number) =>
    apiClient.get<PaginatedResponse<VendorLeadItem>>('/vendor/leads/', { params: { page } }),

  get: (id: number) =>
    apiClient.get<VendorLeadDetail>(`/vendor/leads/${id}/`),
}
