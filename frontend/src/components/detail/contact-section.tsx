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
      <div className="bg-[var(--color-surface-container-high)] p-6 md:p-8 rounded-xl sticky top-28 shadow-sm space-y-6">
        <h4 className="text-xs uppercase tracking-widest font-bold text-[var(--color-primary)]">Direct Concierge</h4>
        <div className="space-y-4">
          {contact.phone && (
            <a href={`tel:${contact.phone}`}
              className="flex items-center gap-3 text-[var(--color-on-surface)] hover:text-[var(--color-primary)] transition-colors">
              <span className="material-symbols-outlined text-[var(--color-primary)]">call</span>
              <span className="text-sm font-medium">{contact.phone}</span>
            </a>
          )}
          {contact.whatsapp && (
            <a href={`https://wa.me/${contact.whatsapp.replace(/[^0-9]/g, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 text-[var(--color-on-surface)] hover:text-[#075E54] transition-colors">
              <span className="material-symbols-outlined text-[#25D366]">chat</span>
              <span className="text-sm font-medium">WhatsApp</span>
            </a>
          )}
          <hr className="border-[var(--color-outline-variant)]/30" />
          <button
            onClick={onConciergeClick}
            className="btn-gold w-full py-3 rounded-sm text-xs tracking-widest"
          >
            {t('getLowestRate')}
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-[var(--color-surface-container-high)] p-6 md:p-8 rounded-xl sticky top-28 shadow-sm space-y-6">
      <h4 className="text-xs uppercase tracking-widest font-bold text-[var(--color-primary)]">Direct Concierge</h4>

      <div className="space-y-6">
        {/* Masked contact */}
        <div className="relative overflow-hidden group">
          <div className="blur-md select-none pointer-events-none text-xl font-bold text-[var(--color-on-surface)]">
            +91 98XXX XXXXX
          </div>
          <div className="absolute inset-0 flex items-center justify-center bg-[var(--color-surface-container-high)]/60 backdrop-blur-sm">
            <button
              onClick={() => revealContact('call')}
              className="text-xs font-bold text-[var(--color-primary)] underline underline-offset-4 hover:no-underline"
            >
              Login to View
            </button>
          </div>
        </div>

        <p className="text-xs text-[var(--color-on-surface-variant)] leading-tight">
          Verified members get exclusive access to vendor direct lines and seasonal discounts.
        </p>

        <hr className="border-[var(--color-outline-variant)]/30" />

        {/* Action buttons */}
        <div className="space-y-3">
          <button
            onClick={() => revealContact('call')}
            className="btn-ghost w-full py-3 rounded-sm flex items-center justify-center gap-2 text-xs uppercase tracking-widest"
          >
            <span className="material-symbols-outlined text-sm">call</span>
            {t('call')}
          </button>
          <button
            onClick={() => revealContact('whatsapp')}
            className="w-full py-3 rounded-sm border border-[#25D366]/30 text-[#075E54] flex items-center justify-center gap-2 text-xs uppercase tracking-widest hover:bg-[#25D366]/5 transition-colors"
          >
            <span className="material-symbols-outlined text-sm">chat</span>
            WhatsApp
          </button>
          <button
            onClick={() => withAuth(onConciergeClick)}
            className="btn-gold w-full py-3 rounded-sm text-xs tracking-widest shadow-lg shadow-[var(--color-primary)]/20"
          >
            {t('getLowestRate')}
          </button>
        </div>
      </div>
    </div>
  )
}
