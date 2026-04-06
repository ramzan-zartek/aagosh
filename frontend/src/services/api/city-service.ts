import { serverApiClient } from './axios-client'
import type { City } from '@/types'

export const cityService = {
  list: () => serverApiClient.get<City[]>('/cities/'),
}
