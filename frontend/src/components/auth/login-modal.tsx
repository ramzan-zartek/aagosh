'use client'

import { useState, useEffect, useCallback } from 'react'
import { useTranslations } from 'next-intl'
import { useAuth } from '@/hooks/use-auth'
import { authService } from '@/services/api/auth-service'

export function LoginModal() {
  const t = useTranslations('auth')
  const { login } = useAuth()
  const [isOpen, setIsOpen] = useState(false)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [otp, setOtp] = useState('')
  const [step, setStep] = useState<'phone' | 'otp'>('phone')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const openModal = useCallback(() => {
    setIsOpen(true)
    setStep('phone')
    setName('')
    setPhone('')
    setOtp('')
    setError('')
  }, [])

  useEffect(() => {
    window.addEventListener('open-login-modal', openModal)
    return () => window.removeEventListener('open-login-modal', openModal)
  }, [openModal])

  const handleSendOTP = async () => {
    if (!name.trim() || !phone.trim()) return
    setLoading(true)
    setError('')
    try {
      await authService.requestOTP(phone)
      setStep('otp')
    } catch {
      setError('Failed to send OTP. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyOTP = async () => {
    if (!otp.trim()) return
    setLoading(true)
    setError('')
    try {
      const { data } = await authService.verifyOTP(phone, otp, name)
      login(data.user, data.tokens)
      setIsOpen(false)
    } catch {
      setError('Invalid OTP. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={() => setIsOpen(false)} />
      <div className="relative bg-white rounded-xl p-6 w-full max-w-sm mx-4 shadow-xl">
        <button
          onClick={() => setIsOpen(false)}
          className="absolute top-3 right-3 text-gray-400 hover:text-gray-600"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <h2 className="text-lg font-bold mb-1">{t('loginTitle')}</h2>
        <p className="text-sm text-gray-500 mb-4">{t('loginSubtitle')}</p>

        {error && (
          <div className="mb-3 p-2 bg-red-50 text-red-600 text-sm rounded">{error}</div>
        )}

        {step === 'phone' ? (
          <div className="space-y-3">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t('namePlaceholder')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
            />
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder={t('phonePlaceholder')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
              onKeyDown={(e) => e.key === 'Enter' && handleSendOTP()}
            />
            <button
              onClick={handleSendOTP}
              disabled={loading || !phone.trim() || !name.trim()}
              className="w-full py-2 bg-[var(--color-primary)] text-white rounded-lg hover:bg-[var(--color-primary-light)] disabled:opacity-50 transition"
            >
              {loading ? '...' : t('sendOtp')}
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-green-600">{t('otpSent')}</p>
            <input
              type="text"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              placeholder={t('otpPlaceholder')}
              maxLength={6}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
              onKeyDown={(e) => e.key === 'Enter' && handleVerifyOTP()}
            />
            <button
              onClick={handleVerifyOTP}
              disabled={loading || !otp.trim()}
              className="w-full py-2 bg-[var(--color-primary)] text-white rounded-lg hover:bg-[var(--color-primary-light)] disabled:opacity-50 transition"
            >
              {loading ? '...' : t('verifyOtp')}
            </button>
            <button
              onClick={() => setStep('phone')}
              className="w-full text-sm text-gray-500 hover:text-gray-700"
            >
              Change number
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
