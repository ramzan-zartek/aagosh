import { serverApiClient } from './axios-client'
import type { City, PaginatedResponse } from '@/types'

export const cityService = {
  list: () => serverApiClient.get<PaginatedResponse<City>>('/cities/'),
}
