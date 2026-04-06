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
      <main className="min-h-screen flex flex-col md:flex-row">
        {/* Left Side: Editorial Content Spread */}
        <section className="hidden md:flex md:w-1/2 lg:w-3/5 bg-[var(--color-surface-container)] relative overflow-hidden items-center justify-center p-12">
          <div className="absolute inset-0 z-0">
            <div
              className="w-full h-full bg-cover bg-center opacity-90"
              style={{
                backgroundImage:
                  "url('https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=1200&q=80')",
                transform: 'scale(1.05)',
              }}
            />
            <div className="absolute inset-0 bg-[#775a19]/10 mix-blend-multiply" />
          </div>
          <div className="relative z-10 max-w-xl">
            <span className="inline-block px-4 py-1 bg-white/80 backdrop-blur-md text-[var(--color-primary)] text-xs tracking-widest uppercase mb-4">
              The Editorial Marketplace
            </span>
            <h1 className="font-headline text-5xl lg:text-7xl italic text-[#261900] mb-6 leading-tight">
              Welcome to the Community.
            </h1>
            <p className="text-lg text-[var(--color-on-surface-variant)] leading-relaxed max-w-md">
              Your application is under review. Our editorial team carefully curates every partner
              to ensure the highest standards.
            </p>
          </div>
          <div className="absolute bottom-12 left-12 flex items-center gap-3">
            <div className="w-10 h-10 border border-[var(--color-primary)]/30 flex items-center justify-center rounded-sm">
              <span className="font-headline italic text-2xl text-[var(--color-primary)]">A</span>
            </div>
            <span className="font-headline text-xl tracking-tighter text-[var(--color-on-surface)]">
              Aagosh
            </span>
          </div>
        </section>

        {/* Right Side: Success State */}
        <section className="flex-1 bg-[var(--color-surface)] flex flex-col items-center justify-center p-8 md:p-16 lg:p-24">
          <div className="w-full max-w-md text-center">
            <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-[var(--color-primary)]/10 flex items-center justify-center">
              <span className="material-symbols-outlined text-[var(--color-primary)] text-3xl">
                check_circle
              </span>
            </div>
            <h2 className="font-headline text-3xl text-[var(--color-on-surface)] mb-4">
              Application Submitted
            </h2>
            <p className="text-[var(--color-on-surface-variant)] leading-relaxed mb-2">
              Your account is pending admin approval.
            </p>
            <p className="text-sm text-[var(--color-on-surface-variant)] leading-relaxed mb-8">
              You&apos;ll be able to login once your application has been reviewed. Expect a
              response within 48 hours.
            </p>
            <div className="flex items-start gap-3 bg-[var(--color-surface-container-low)] p-4 rounded-sm border border-[var(--color-outline-variant)]/30 text-left mb-8">
              <span className="material-symbols-outlined text-[var(--color-tertiary)] text-lg">
                verified_user
              </span>
              <p className="text-[11px] text-[var(--color-on-surface-variant)] leading-snug">
                <span className="font-bold block uppercase tracking-tighter mb-1">
                  Curation Notice
                </span>
                All registrations are subject to rigorous admin approval to maintain our editorial
                standards.
              </p>
            </div>
            <Link
              href="/vendor/login"
              className="btn-gold inline-block px-8 py-3 text-xs tracking-[0.2em] uppercase rounded-sm"
            >
              Go to Login
            </Link>
          </div>
        </section>
      </main>
    )
  }

  return (
    <main className="min-h-screen flex flex-col md:flex-row">
      {/* Left Side: Editorial Content Spread */}
      <section className="hidden md:flex md:w-1/2 lg:w-3/5 bg-[var(--color-surface-container)] relative overflow-hidden items-center justify-center p-12">
        <div className="absolute inset-0 z-0">
          <div
            className="w-full h-full bg-cover bg-center opacity-90"
            style={{
              backgroundImage:
                "url('https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=1200&q=80')",
              transform: 'scale(1.05)',
            }}
          />
          <div className="absolute inset-0 bg-[#775a19]/10 mix-blend-multiply" />
        </div>
        <div className="relative z-10 max-w-xl">
          <div className="mb-6">
            <span className="inline-block px-4 py-1 bg-white/80 backdrop-blur-md text-[var(--color-primary)] text-xs tracking-widest uppercase mb-4">
              The Editorial Marketplace
            </span>
            <h1 className="font-headline text-5xl lg:text-7xl italic text-[#261900] mb-6 leading-tight">
              Elevate Your Artistry to the World Stage.
            </h1>
            <p className="text-lg text-[var(--color-on-surface-variant)] leading-relaxed max-w-md">
              Aagosh is more than a marketplace; it is a curated gallery for the finest event
              creators. Join a community where excellence is the only standard.
            </p>
          </div>
          <div className="flex gap-12 mt-12">
            <div>
              <p className="text-3xl font-headline text-[var(--color-primary)]">500+</p>
              <p className="text-[10px] uppercase tracking-widest text-[var(--color-on-surface-variant)]">
                Elite Vendors
              </p>
            </div>
            <div>
              <p className="text-3xl font-headline text-[var(--color-primary)]">12k</p>
              <p className="text-[10px] uppercase tracking-widest text-[var(--color-on-surface-variant)]">
                Luxury Events
              </p>
            </div>
          </div>
        </div>
        <div className="absolute bottom-12 left-12 flex items-center gap-3">
          <div className="w-10 h-10 border border-[var(--color-primary)]/30 flex items-center justify-center rounded-sm">
            <span className="font-headline italic text-2xl text-[var(--color-primary)]">A</span>
          </div>
          <span className="font-headline text-xl tracking-tighter text-[var(--color-on-surface)]">
            Aagosh
          </span>
        </div>
      </section>

      {/* Right Side: Form Canvas */}
      <section className="flex-1 bg-[var(--color-surface)] flex flex-col items-center justify-center p-8 md:p-16 lg:p-24">
        <div className="w-full max-w-md">
          {/* Header with tabs */}
          <div className="mb-12 flex items-center justify-between border-b border-[var(--color-outline-variant)]/20 pb-4">
            <h2 className="font-headline text-3xl text-[var(--color-on-surface)]">Vendor Portal</h2>
            <div className="flex gap-6 text-xs tracking-widest uppercase">
              <Link
                href="/vendor/login"
                className="text-[var(--color-on-surface-variant)] hover:text-[var(--color-primary)] transition-colors pb-4 -mb-[18px]"
              >
                Login
              </Link>
              <span className="text-[var(--color-primary)] border-b-2 border-[var(--color-primary)] pb-4 -mb-[18px] font-bold cursor-default">
                Register
              </span>
            </div>
          </div>

          {/* Registration Form */}
          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="space-y-6">
              {error && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-sm">
                  {error}
                </div>
              )}
              <div className="group">
                <label className="block text-[10px] uppercase tracking-widest text-[var(--color-on-surface-variant)] mb-2">
                  Business Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  placeholder="Grand Atrium Events"
                  className="input-editorial w-full bg-transparent py-3 px-0 border-0 border-b-2 border-[var(--color-outline-variant)]/30 text-[var(--color-on-surface)] placeholder:text-[var(--color-outline-variant)] focus:ring-0 focus:border-[var(--color-primary)] transition-colors"
                />
              </div>
              <div className="group">
                <label className="block text-[10px] uppercase tracking-widest text-[var(--color-on-surface-variant)] mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="curator@aagosh.com"
                  className="input-editorial w-full bg-transparent py-3 px-0 border-0 border-b-2 border-[var(--color-outline-variant)]/30 text-[var(--color-on-surface)] placeholder:text-[var(--color-outline-variant)] focus:ring-0 focus:border-[var(--color-primary)] transition-colors"
                />
              </div>
              <div className="group">
                <label className="block text-[10px] uppercase tracking-widest text-[var(--color-on-surface-variant)] mb-2">
                  Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={8}
                  placeholder="••••••••"
                  className="input-editorial w-full bg-transparent py-3 px-0 border-0 border-b-2 border-[var(--color-outline-variant)]/30 text-[var(--color-on-surface)] placeholder:text-[var(--color-outline-variant)] focus:ring-0 focus:border-[var(--color-primary)] transition-colors"
                />
                <p className="text-[10px] text-[var(--color-outline)] mt-1 tracking-wide">
                  Minimum 8 characters
                </p>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-gold w-full py-4 text-white text-xs tracking-[0.2em] uppercase rounded-sm hover:scale-[1.02] active:scale-95 transition-all shadow-xl shadow-[#775a19]/10 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? 'Submitting Application…' : 'Create Business Account'}
            </button>
          </form>

          {/* Curation Notice */}
          <div className="pt-8 space-y-6">
            <div className="bg-[var(--color-surface-container-low)] p-6 rounded-md">
              <div className="flex items-start gap-3 bg-[var(--color-tertiary-fixed)]/10 p-4 rounded-sm border border-[var(--color-tertiary-container)]/20">
                <span className="material-symbols-outlined text-[var(--color-tertiary)] text-lg">
                  verified_user
                </span>
                <p className="text-[11px] text-[var(--color-on-surface-variant)] leading-snug">
                  <span className="font-bold block uppercase tracking-tighter mb-1">
                    Curation Notice
                  </span>
                  All new registrations are subject to rigorous admin approval to maintain our
                  editorial standards. Expect a response within 48 hours.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-16 text-center">
          <p className="text-[10px] uppercase tracking-[0.2em] text-[var(--color-outline)]">
            © 2024 Aagosh Editorial Marketplace
          </p>
          <div className="mt-4 flex gap-6 justify-center">
            <a
              href="#"
              className="text-[10px] uppercase tracking-widest text-[var(--color-outline)] hover:text-[var(--color-primary)] transition-colors"
            >
              Help Center
            </a>
            <a
              href="#"
              className="text-[10px] uppercase tracking-widest text-[var(--color-outline)] hover:text-[var(--color-primary)] transition-colors"
            >
              Terms
            </a>
            <a
              href="#"
              className="text-[10px] uppercase tracking-widest text-[var(--color-outline)] hover:text-[var(--color-primary)] transition-colors"
            >
              Privacy
            </a>
          </div>
        </footer>
      </section>
    </main>
  )
}
