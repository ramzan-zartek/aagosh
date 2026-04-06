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
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white rounded-xl p-6 w-full max-w-md mx-4 shadow-xl">
        <button onClick={onClose} className="absolute top-3 right-3 text-gray-400 hover:text-gray-600">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {submitted ? (
          <div className="text-center py-6">
            <div className="text-4xl mb-3">✓</div>
            <h3 className="text-lg font-bold">Request Submitted!</h3>
            <p className="text-sm text-gray-500 mt-2">Our team will contact you with the best deals for {listingTitle}.</p>
            <button onClick={onClose} className="mt-4 px-4 py-2 bg-[var(--color-primary)] text-white rounded-lg text-sm">Done</button>
          </div>
        ) : (
          <>
            <h2 className="text-lg font-bold mb-1">{t('title')}</h2>
            <p className="text-sm text-gray-500 mb-4">{t('description')}</p>
            <form onSubmit={handleSubmit} className="space-y-3">
              <textarea value={requirements} onChange={(e) => setRequirements(e.target.value)}
                placeholder={t('requirementsPlaceholder')} rows={3} required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]" />
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-gray-600">{t('eventDate')}</label>
                  <input type="date" value={eventDate} onChange={(e) => setEventDate(e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm" />
                </div>
                <div>
                  <label className="text-xs text-gray-600">{t('guestCount')}</label>
                  <input type="number" value={guestCount} onChange={(e) => setGuestCount(e.target.value)} placeholder="e.g. 200" className="w-full px-3 py-2 border rounded-lg text-sm" />
                </div>
              </div>
              <button type="submit" disabled={loading || !requirements.trim()}
                className="w-full py-2.5 bg-[var(--color-accent)] text-white rounded-lg hover:bg-red-600 disabled:opacity-50 transition font-medium text-sm">
                {loading ? '...' : t('submit')}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  )
}
