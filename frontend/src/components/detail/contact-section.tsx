'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { useLoginGate } from '@/hooks/use-login-gate'
import { leadService } from '@/services/api/lead-service'
import type { VenueDetail, VendorDetail } from '@/types'

interface ContactSectionProps {
  listing: VenueDetail | VendorDetail
  type: 'venue' | 'vendor'
  onConciergeClick: () => void
}

export function ContactSection({ listing, type, onConciergeClick }: ContactSectionProps) {
  const t = useTranslations('common')
  const { withAuth, isAuthenticated } = useLoginGate()
  const [contactRevealed, setContactRevealed] = useState(false)
  const [contact, setContact] = useState(listing.contact)

  const revealContact = async (method: 'call' | 'whatsapp') => {
    withAuth(async () => {
      if (!contactRevealed) {
        try {
          let revealedContact: typeof listing.contact
          if (type === 'venue') {
            const { venueService } = await import('@/services/api/venue-service')
            const { data } = await venueService.getBySlugAuth(listing.slug)
            revealedContact = data.contact
          } else {
            const { vendorService } = await import('@/services/api/vendor-service')
            const { data } = await vendorService.getBySlugAuth(listing.slug)
            revealedContact = data.contact
          }
          setContact(revealedContact)
          setContactRevealed(true)
          await leadService.create({ [type]: listing.id, method })
        } catch {}
      }
    })
  }

  if (isAuthenticated && contact) {
    return (
      <div className="border border-gray-200 rounded-xl p-5 space-y-3">
        <h3 className="font-semibold">Contact Details</h3>
        {contact.phone && (
          <a href={`tel:${contact.phone}`} className="flex items-center gap-2 text-[var(--color-primary)] hover:underline">
            <span>📞</span> {contact.phone}
          </a>
        )}
        {contact.whatsapp && (
          <a href={`https://wa.me/${contact.whatsapp.replace(/[^0-9]/g, '')}`} target="_blank" rel="noopener noreferrer"
            className="flex items-center gap-2 text-green-600 hover:underline">
            <span>💬</span> WhatsApp: {contact.whatsapp}
          </a>
        )}
        <button onClick={onConciergeClick}
          className="w-full py-2.5 bg-[var(--color-accent)] text-white rounded-lg hover:bg-red-600 transition font-medium text-sm">
          {t('getLowestRate')}
        </button>
      </div>
    )
  }

  return (
    <div className="border border-gray-200 rounded-xl p-5 space-y-3">
      <h3 className="font-semibold">Contact</h3>
      <button onClick={() => revealContact('call')}
        className="w-full py-2.5 bg-[var(--color-primary)] text-white rounded-lg hover:bg-[var(--color-primary-light)] transition text-sm">
        📞 {t('call')}
      </button>
      <button onClick={() => revealContact('whatsapp')}
        className="w-full py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition text-sm">
        💬 {t('whatsapp')}
      </button>
      <button onClick={() => withAuth(onConciergeClick)}
        className="w-full py-2.5 bg-[var(--color-accent)] text-white rounded-lg hover:bg-red-600 transition font-medium text-sm">
        {t('getLowestRate')}
      </button>
    </div>
  )
}
