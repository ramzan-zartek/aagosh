'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/use-auth'
import apiClient from '@/services/api/axios-client'
import type { User, AuthTokens } from '@/types'

export default function AdminLoginPage() {
  const { login, logout, isAuthenticated, user } = useAuth()
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (isAuthenticated && user?.role === 'admin') {
      router.replace('/admin-panel/dashboard')
    }
  }, [isAuthenticated, user, router])

  if (isAuthenticated && user?.role === 'admin') {
    return null
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      // Clear any existing non-admin session first
      if (user && user.role !== 'admin') {
        await logout()
      }
      const { data } = await apiClient.post<{ user: User; tokens: AuthTokens }>('/auth/admin/login/', { email, password })
      login(data.user, data.tokens)
      router.replace('/admin-panel/dashboard')
    } catch {
      setError('Invalid credentials. Please verify your administrative access.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4"
      style={{ background: 'var(--color-surface-container-low)' }}>
      {/* Subtle background pattern */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full opacity-[0.03]"
          style={{ background: 'radial-gradient(circle, var(--color-primary-container), transparent)', filter: 'blur(60px)' }} />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full opacity-[0.03]"
          style={{ background: 'radial-gradient(circle, var(--color-primary-container), transparent)', filter: 'blur(60px)' }} />
      </div>

      <div className="w-full max-w-sm relative z-10">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="w-16 h-16 mx-auto mb-6 flex items-center justify-center rounded-sm"
            style={{ background: 'rgba(119,90,25,0.08)', border: '1px solid rgba(119,90,25,0.15)' }}>
            <span className="font-headline italic text-3xl font-bold" style={{ color: 'var(--color-primary)' }}>
              A
            </span>
          </div>
          <h1 className="font-headline text-3xl italic mb-1" style={{ color: 'var(--color-primary)' }}>
            Aagosh
          </h1>
          <p className="text-[11px] uppercase tracking-[0.25em]" style={{ color: 'var(--color-outline)' }}>
            Administrative Portal
          </p>
        </div>

        {/* Card */}
        <div className="rounded-sm p-8" style={{
          background: 'white',
          boxShadow: 'var(--shadow-elevated)',
          border: '1px solid var(--color-outline-variant)',
        }}>
          <h2 className="font-headline text-xl text-[var(--color-on-surface)] mb-1">Secure Access</h2>
          <p className="text-xs text-[var(--color-on-surface-variant)] mb-6 tracking-wide">
            Enter your administrative credentials to continue.
          </p>

          {error && (
            <div className="mb-5 px-4 py-3 rounded-sm text-sm"
              style={{ background: '#ffebee', color: '#c62828', border: '1px solid #ffcdd2' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-[11px] uppercase tracking-widest text-[var(--color-on-surface-variant)] mb-2">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="admin@aagosh.com"
                className="input-editorial w-full px-4 py-3 rounded-sm text-sm text-[var(--color-on-surface)]"
                style={{ background: 'var(--color-surface-container-low)' }}
              />
            </div>
            <div>
              <label className="block text-[11px] uppercase tracking-widest text-[var(--color-on-surface-variant)] mb-2">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="••••••••"
                className="input-editorial w-full px-4 py-3 rounded-sm text-sm text-[var(--color-on-surface)]"
                style={{ background: 'var(--color-surface-container-low)' }}
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="btn-gold w-full py-3 rounded-sm text-xs tracking-widest uppercase disabled:opacity-50 mt-2"
            >
              {loading ? 'Authenticating...' : 'Access Admin Panel'}
            </button>
          </form>
        </div>

        <p className="text-center text-[10px] uppercase tracking-widest mt-8"
          style={{ color: 'var(--color-outline)' }}>
          Restricted Access — Authorised Personnel Only
        </p>
      </div>
    </div>
  )
}
