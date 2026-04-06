import { serverApiClient } from './axios-client'
import type { Category } from '@/types'

export const categoryService = {
  list: (type?: 'venue' | 'vendor') =>
    serverApiClient.get<Category[]>('/categories/', {
      params: type ? { type } : undefined,
    }),

  getBySlug: (slug: string) =>
    serverApiClient.get<Category>(`/categories/${slug}/`),
}
