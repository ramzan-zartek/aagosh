import apiClient from './axios-client'
import type { LeadCreatePayload } from '@/types'

export const leadService = {
  create: (data: LeadCreatePayload) => apiClient.post('/leads/', data),
}
