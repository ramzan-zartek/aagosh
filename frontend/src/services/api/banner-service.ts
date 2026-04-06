import { serverApiClient } from './axios-client'
import type { Banner } from '@/types'

export const bannerService = {
  list: () => serverApiClient.get<Banner[]>('/banners/'),
}
