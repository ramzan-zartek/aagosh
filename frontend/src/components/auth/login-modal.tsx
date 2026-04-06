'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { useTranslations } from 'next-intl'
import { useAuth } from '@/hooks/use-auth'
import { authService } from '@/services/api/auth-service'

const OTP_LENGTH = 6

export function LoginModal() {
  const t = useTranslations('auth')
  const { login } = useAuth()
  const [isOpen, setIsOpen] = useState(false)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [otpDigits, setOtpDigits] = useState<string[]>(Array(OTP_LENGTH).fill(''))
  const [step, setStep] = useState<'phone' | 'otp'>('phone')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const otpRefs = useRef<(HTMLInputElement | null)[]>([])

  const openModal = useCallback(() => {
    setIsOpen(true)
    setStep('phone')
    setName('')
    setPhone('')
    setOtpDigits(Array(OTP_LENGTH).fill(''))
    setError('')
  }, [])

  useEffect(() => {
    window.addEventListener('open-login-modal', openModal)
    return () => window.removeEventListener('open-login-modal', openModal)
  }, [openModal])

  // Focus first OTP box when step changes to otp
  useEffect(() => {
    if (step === 'otp') {
      setTimeout(() => otpRefs.current[0]?.focus(), 80)
    }
  }, [step])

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

  const handleOtpDigit = (index: number, value: string) => {
    const digit = value.replace(/\D/g, '').slice(-1)
    const next = [...otpDigits]
    next[index] = digit
    setOtpDigits(next)
    if (digit && index < OTP_LENGTH - 1) {
      otpRefs.current[index + 1]?.focus()
    }
  }

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus()
    }
    if (e.key === 'Enter') {
      const otp = otpDigits.join('')
      if (otp.length === OTP_LENGTH) handleVerifyOTP(otp)
    }
  }

  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault()
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LENGTH)
    const next = [...otpDigits]
    pasted.split('').forEach((ch, i) => { next[i] = ch })
    setOtpDigits(next)
    const focusIndex = Math.min(pasted.length, OTP_LENGTH - 1)
    otpRefs.current[focusIndex]?.focus()
  }

  const handleVerifyOTP = async (otp?: string) => {
    const code = otp ?? otpDigits.join('')
    if (code.length !== OTP_LENGTH) return
    setLoading(true)
    setError('')
    try {
      const { data } = await authService.verifyOTP(phone, code, name)
      login(data.user, data.tokens)
      setIsOpen(false)
    } catch {
      setError('Invalid OTP. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const closeModal = () => setIsOpen(false)

  if (!isOpen) return null

  const otpComplete = otpDigits.every(Boolean)

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0"
        style={{ background: 'rgba(28,27,27,0.72)' }}
        onClick={closeModal}
      />

      {/* Modal card — split layout */}
      <div
        className="relative z-10 w-full max-w-[860px] rounded-none overflow-hidden flex"
        style={{
          boxShadow: '0 24px 60px rgba(0,0,0,0.35)',
          maxHeight: '92vh',
        }}
      >

        {/* Left panel: decorative image side */}
        <div
          className="hidden md:flex flex-col justify-end w-[45%] relative shrink-0"
          style={{
            background: 'linear-gradient(160deg, #2a1f00 0%, #775a19 60%, #c5a059 100%)',
            minHeight: '540px',
          }}
        >
          {/* Subtle pattern overlay */}
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                'repeating-linear-gradient(45deg, rgba(255,255,255,0.02) 0px, rgba(255,255,255,0.02) 1px, transparent 1px, transparent 12px)',
            }}
          />
          {/* Overlay text */}
          <div className="relative p-10">
            <p
              className="font-headline italic text-[1.6rem] leading-snug mb-3"
              style={{ color: 'rgba(255,222,165,0.95)' }}
            >
              Crafting your
              <br />
              perfect narrative
            </p>
            <div
              className="w-10 h-px mb-4"
              style={{ background: 'rgba(197,160,89,0.6)' }}
            />
            <p
              className="text-[0.65rem] tracking-[0.2em] uppercase"
              style={{ color: 'rgba(255,222,165,0.55)' }}
            >
              The Editorial Marketplace
            </p>
          </div>
        </div>

        {/* Right panel: form */}
        <div
          className="flex-1 flex flex-col overflow-y-auto"
          style={{ background: 'var(--color-surface)' }}
        >
          {/* Close button */}
          <button
            onClick={closeModal}
            className="absolute top-4 right-4 z-20 w-8 h-8 flex items-center justify-center rounded-full transition-colors duration-200"
            style={{ color: 'var(--color-on-surface-variant)' }}
            onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--color-on-surface)')}
            onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--color-on-surface-variant)')}
            aria-label="Close"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>

          <div className="flex flex-col justify-center flex-1 px-8 py-10 sm:px-12">

            {/* Branding */}
            <div className="mb-7">
              <p
                className="font-headline italic text-[1.9rem] leading-none mb-2"
                style={{ color: 'var(--color-primary)' }}
              >
                Aagosh
              </p>
              <h2
                className="text-base font-semibold leading-snug"
                style={{ color: 'var(--color-on-surface)' }}
              >
                Welcome to The Editorial Marketplace
              </h2>
              <p
                className="text-[0.7rem] tracking-[0.12em] uppercase mt-1"
                style={{ color: 'var(--color-on-surface-variant)' }}
              >
                {step === 'phone' ? 'Enter your details to continue' : `OTP sent to +91 ${phone}`}
              </p>
            </div>

            {/* Error */}
            {error && (
              <div
                className="mb-4 px-4 py-2.5 text-sm rounded-sm"
                style={{
                  background: '#fff1f1',
                  color: 'var(--color-error)',
                  border: '1px solid #ffd7d7',
                }}
              >
                {error}
              </div>
            )}

            {step === 'phone' ? (
              <div className="space-y-4">

                {/* Name input */}
                <div>
                  <label
                    htmlFor="modal-name"
                    className="block text-[0.65rem] tracking-[0.15em] uppercase mb-1.5"
                    style={{ color: 'var(--color-on-surface-variant)' }}
                  >
                    Full Name
                  </label>
                  <input
                    id="modal-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="input-editorial w-full px-4 py-3 text-sm rounded-none"
                    style={{ color: 'var(--color-on-surface)' }}
                    autoComplete="name"
                  />
                </div>

                {/* Phone input with +91 prefix */}
                <div>
                  <label
                    htmlFor="modal-phone"
                    className="block text-[0.65rem] tracking-[0.15em] uppercase mb-1.5"
                    style={{ color: 'var(--color-on-surface-variant)' }}
                  >
                    Mobile Number
                  </label>
                  <div
                    className="flex items-stretch input-editorial rounded-none overflow-hidden"
                    style={{ border: '1.5px solid var(--color-outline-variant)' }}
                  >
                    <span
                      className="flex items-center px-3 text-sm font-medium border-r shrink-0"
                      style={{
                        color: 'var(--color-on-surface-variant)',
                        borderColor: 'var(--color-outline-variant)',
                        background: 'var(--color-surface-container-low)',
                      }}
                    >
                      +91
                    </span>
                    <input
                      id="modal-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                      placeholder="10-digit number"
                      className="flex-1 px-4 py-3 text-sm bg-transparent outline-none"
                      style={{ color: 'var(--color-on-surface)' }}
                      autoComplete="tel"
                      onKeyDown={(e) => e.key === 'Enter' && handleSendOTP()}
                    />
                  </div>
                </div>

                {/* CTA */}
                <button
                  onClick={handleSendOTP}
                  disabled={loading || !phone.trim() || !name.trim()}
                  className="btn-gold w-full py-3.5 text-[0.65rem] tracking-[0.18em] mt-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'SENDING OTP…' : 'REQUEST CALL OTP'}
                </button>

                {/* Join as Vendor link */}
                <p
                  className="text-center text-[0.7rem] pt-1"
                  style={{ color: 'var(--color-on-surface-variant)' }}
                >
                  A wedding professional?{' '}
                  <a
                    href="/in/en/vendor/register"
                    className="underline underline-offset-2 transition-colors duration-150"
                    style={{ color: 'var(--color-primary)' }}
                  >
                    Join as Vendor
                  </a>
                </p>
              </div>

            ) : (
              <div className="space-y-4">

                {/* OTP digit boxes */}
                <div>
                  <label
                    className="block text-[0.65rem] tracking-[0.15em] uppercase mb-3"
                    style={{ color: 'var(--color-on-surface-variant)' }}
                  >
                    Enter 6-Digit OTP
                  </label>
                  <div className="flex gap-2.5 justify-between" onPaste={handleOtpPaste}>
                    {otpDigits.map((digit, i) => (
                      <input
                        key={i}
                        ref={(el) => { otpRefs.current[i] = el }}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleOtpDigit(i, e.target.value)}
                        onKeyDown={(e) => handleOtpKeyDown(i, e)}
                        className="input-editorial w-full aspect-square text-center text-lg font-semibold rounded-none outline-none caret-transparent"
                        style={{
                          color: digit ? 'var(--color-primary)' : 'var(--color-on-surface)',
                          minWidth: 0,
                        }}
                        aria-label={`OTP digit ${i + 1}`}
                      />
                    ))}
                  </div>
                </div>

                {/* Verify CTA */}
                <button
                  onClick={() => handleVerifyOTP()}
                  disabled={loading || !otpComplete}
                  className="btn-gold w-full py-3.5 text-[0.65rem] tracking-[0.18em] mt-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'VERIFYING…' : 'AUTHENTICATE IDENTITY'}
                </button>

                {/* Resend / change number */}
                <div className="flex items-center justify-between pt-1">
                  <button
                    onClick={handleSendOTP}
                    disabled={loading}
                    className="text-[0.7rem] underline underline-offset-2 transition-colors duration-150 disabled:opacity-50"
                    style={{ color: 'var(--color-on-surface-variant)' }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--color-primary)')}
                    onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--color-on-surface-variant)')}
                  >
                    Request Call OTP
                  </button>
                  <button
                    onClick={() => {
                      setStep('phone')
                      setOtpDigits(Array(OTP_LENGTH).fill(''))
                      setError('')
                    }}
                    className="text-[0.7rem] transition-colors duration-150"
                    style={{ color: 'var(--color-on-surface-variant)' }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--color-primary)')}
                    onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--color-on-surface-variant)')}
                  >
                    Change number
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
