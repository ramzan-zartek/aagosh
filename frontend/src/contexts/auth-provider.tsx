'use client'

import { createContext, useState, useCallback, ReactNode } from 'react'
import type { User, AuthTokens } from '@/types'
import { authService } from '@/services/api/auth-service'

export interface AuthContextType {
  user: User | null
  tokens: AuthTokens | null
  login: (user: User, tokens: AuthTokens) => void
  logout: () => Promise<void>
  isAuthenticated: boolean
}

export const AuthContext = createContext<AuthContextType>({
  user: null,
  tokens: null,
  login: () => {},
  logout: async () => {},
  isAuthenticated: false,
})

function readStoredUser(): User | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = localStorage.getItem('user')
    return raw ? (JSON.parse(raw) as User) : null
  } catch {
    return null
  }
}

function readStoredTokens(): AuthTokens | null {
  if (typeof window === 'undefined') return null
  const access = localStorage.getItem('access_token')
  const refresh = localStorage.getItem('refresh_token')
  return access && refresh ? { access, refresh } : null
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(readStoredUser)
  const [tokens, setTokens] = useState<AuthTokens | null>(readStoredTokens)

  const login = useCallback((user: User, tokens: AuthTokens) => {
    setUser(user)
    setTokens(tokens)
    localStorage.setItem('access_token', tokens.access)
    localStorage.setItem('refresh_token', tokens.refresh)
    localStorage.setItem('user', JSON.stringify(user))
  }, [])

  const logout = useCallback(async () => {
    const refreshToken = localStorage.getItem('refresh_token')
    if (refreshToken) {
      try { await authService.logout(refreshToken) } catch {}
    }
    setUser(null)
    setTokens(null)
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    localStorage.removeItem('user')
  }, [])

  return (
    <AuthContext.Provider value={{ user, tokens, login, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  )
}
