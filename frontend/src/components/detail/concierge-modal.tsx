'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { leadService } from '@/services/api/lead-service'

interface ConciergeModalProps {
  isOpen: boolean
  onClose: () => void
  listingId: number
  listingType: 'venue' | 'vendor'
  listingTitle: string
}

export function ConciergeModal({ isOpen, onClose, listingId, listingType, listingTitle }: ConciergeModalProps) {
  const t = useTranslations('concierge')
  const [requirements, setRequirements] = useState('')
  const [eventDate, setEventDate] = useState('')
  const [guestCount, setGuestCount] = useState('')
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  if (!isOpen) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!requirements.trim()) return
    setLoading(true)
    try {
      await leadService.create({
        [listingType]: listingId,
        method: 'concierge',
        requirements,
        event_date: eventDate || undefined,
        guest_count: guestCount ? Number(guestCount) : undefined,
      })
      setSubmitted(true)
    } catch {}
    setLoading(false)
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-[var(--color-surface)] rounded-xl p-6 md:p-8 w-full max-w-md mx-4 shadow-xl">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-[var(--color-outline)] hover:text-[var(--color-on-surface)] transition-colors"
        >
          <span className="material-symbols-outlined">close</span>
        </button>

        {submitted ? (
          <div className="text-center py-8 space-y-4">
            <span className="material-symbols-outlined text-5xl text-[var(--color-primary)]" style={{ fontVariationSettings: "'FILL' 1" }}>
              check_circle
            </span>
            <h3 className="font-headline italic text-2xl text-[var(--color-on-surface)]">Request Submitted</h3>
            <p className="text-sm text-[var(--color-secondary)]">
              Our concierge team will contact you with the best deals for {listingTitle}.
            </p>
            <button
              onClick={onClose}
              className="btn-gold px-8 py-3 rounded-sm text-xs tracking-widest mt-4"
            >
              Done
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-4 mb-6">
              <span className="w-10 h-px bg-[var(--color-primary)]" />
              <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[var(--color-primary)]">
                Concierge
              </span>
            </div>
            <h2 className="font-headline italic text-2xl text-[var(--color-on-surface)] mb-2">{t('title')}</h2>
            <p className="text-sm text-[var(--color-secondary)] mb-6">{t('description')}</p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-bold uppercase tracking-widest text-[var(--color-on-surface)] mb-2 block">
                  Requirements
                </label>
                <textarea
                  value={requirements}
                  onChange={(e) => setRequirements(e.target.value)}
                  placeholder={t('requirementsPlaceholder')}
                  rows={3}
                  required
                  className="input-editorial w-full px-4 py-3 rounded-sm text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold uppercase tracking-widest text-[var(--color-on-surface)] mb-2 block">
                    {t('eventDate')}
                  </label>
                  <input
                    type="date"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="input-editorial w-full px-4 py-3 rounded-sm text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase tracking-widest text-[var(--color-on-surface)] mb-2 block">
                    {t('guestCount')}
                  </label>
                  <input
                    type="number"
                    value={guestCount}
                    onChange={(e) => setGuestCount(e.target.value)}
                    placeholder="e.g. 200"
                    className="input-editorial w-full px-4 py-3 rounded-sm text-sm"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={loading || !requirements.trim()}
                className="btn-gold w-full py-3 rounded-sm text-xs tracking-widest disabled:opacity-50 shadow-lg shadow-[var(--color-primary)]/20"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="material-symbols-outlined animate-spin text-sm">progress_activity</span>
                    Processing...
                  </span>
                ) : t('submit')}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  )
}
