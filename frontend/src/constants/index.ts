export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api'
export const DEFAULT_COUNTRY = process.env.NEXT_PUBLIC_DEFAULT_COUNTRY || 'in'
export const DEFAULT_LOCALE = process.env.NEXT_PUBLIC_DEFAULT_LOCALE || 'en'

export const SUPPORTED_COUNTRIES = ['in'] as const
export const SUPPORTED_LOCALES = ['en'] as const
