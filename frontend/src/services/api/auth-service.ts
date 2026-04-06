import apiClient from './axios-client'
import type { User, AuthTokens } from '@/types'

interface OTPVerifyResponse {
  user: User
  tokens: AuthTokens
}

export const authService = {
  requestOTP: (phone: string) =>
    apiClient.post<{ message: string }>('/auth/otp/request/', { phone }),

  verifyOTP: (phone: string, otp: string, name?: string) =>
    apiClient.post<OTPVerifyResponse>('/auth/otp/verify/', { phone, otp, name }),

  getMe: () =>
    apiClient.get<User>('/auth/me/'),

  logout: (refresh: string) =>
    apiClient.post('/auth/logout/', { refresh }),

  vendorRegister: (email: string, password: string, name: string) =>
    apiClient.post<{ message: string; user: User }>('/auth/vendor/register/', { email, password, name }),

  vendorLogin: (email: string, password: string) =>
    apiClient.post<{ user: User; tokens: AuthTokens }>('/auth/vendor/login/', { email, password }),
}
