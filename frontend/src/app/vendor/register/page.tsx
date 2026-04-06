'use client'

import { useState } from 'react'
import Link from 'next/link'
import { authService } from '@/services/api/auth-service'
import { useVendorAuth } from '@/hooks/use-vendor-auth'

export default function VendorRegisterPage() {
  useVendorAuth({ redirectIfAuth: true })
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name || !email || !password) return
    if (password.length < 8) { setError('Password must be at least 8 characters'); return }
    setLoading(true)
    setError('')
    try {
      await authService.vendorRegister(email, password, name)
      setSuccess(true)
    } catch (err) {
      const e = err as { response?: { data?: { email?: string[]; error?: string } } }
      const data = e.response?.data
      const msg = data?.email?.[0] || data?.error || 'Registration failed'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="w-full max-w-sm bg-white rounded-xl shadow-sm border border-gray-200 p-6 text-center">
          <div className="text-4xl mb-3">✓</div>
          <h2 className="text-lg font-bold">Registration Successful</h2>
          <p className="text-sm text-gray-500 mt-2">Your account is pending admin approval. You&apos;ll be able to login once approved.</p>
          <Link href="/vendor/login" className="inline-block mt-4 px-4 py-2 bg-[var(--color-primary)] text-white rounded-lg text-sm">Go to Login</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-[var(--color-primary)]">EZvenues</h1>
          <p className="text-gray-500 mt-1">Vendor Registration</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold mb-4">Create Account</h2>
          {error && <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg">{error}</div>}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Business Name</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]" />
              <p className="text-xs text-gray-400 mt-1">Minimum 8 characters</p>
            </div>
            <button type="submit" disabled={loading}
              className="w-full py-2.5 bg-[var(--color-primary)] text-white rounded-lg hover:bg-[var(--color-primary-light)] disabled:opacity-50 transition font-medium">
              {loading ? 'Registering...' : 'Register'}
            </button>
          </form>
          <p className="text-center text-sm text-gray-500 mt-4">
            Already have an account? <Link href="/vendor/login" className="text-[var(--color-primary)] hover:underline">Login</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
