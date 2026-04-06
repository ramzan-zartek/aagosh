import { serverApiClient } from './axios-client'
import type { Category, PaginatedResponse } from '@/types'

export const categoryService = {
  list: (type?: 'venue' | 'vendor') =>
    serverApiClient.get<PaginatedResponse<Category>>('/categories/', {
      params: type ? { type } : undefined,
    }),

  getBySlug: (slug: string) =>
    serverApiClient.get<Category>(`/categories/${slug}/`),
}
