'use client'

import { useState, useEffect, useCallback } from 'react'
import { ContactSection } from '@/components/detail/contact-section'
import { ConciergeModal } from '@/components/detail/concierge-modal'
import { RelatedListings } from '@/components/detail/related-listings'
import { useLoginGate } from '@/hooks/use-login-gate'
import { leadService } from '@/services/api/lead-service'
import type { VenueDetail, VenueListItem } from '@/types'

export function VenueDetailClient({ venue, category, related }: { venue: VenueDetail; category: string; related: VenueListItem[] }) {
  const [conciergeOpen, setConciergeOpen] = useState(false)
  const { withAuth } = useLoginGate()

  const openConcierge = useCallback(() => setConciergeOpen(true), [])

  useEffect(() => {
    window.addEventListener('open-concierge-modal', openConcierge)
    return () => window.removeEventListener('open-concierge-modal', openConcierge)
  }, [openConcierge])

  const handleCall = () => {
    withAuth(async () => {
      try {
        await leadService.create({ venue: venue.id, method: 'call' })
        const { venueService } = await import('@/services/api/venue-service')
        const { data } = await venueService.getBySlugAuth(venue.slug)
        if (data.contact?.phone) {
          window.open(`tel:${data.contact.phone}`, '_self')
        }
      } catch {}
    })
  }

  const handleWhatsApp = () => {
    withAuth(async () => {
      try {
        await leadService.create({ venue: venue.id, method: 'whatsapp' })
        const { venueService } = await import('@/services/api/venue-service')
        const { data } = await venueService.getBySlugAuth(venue.slug)
        if (data.contact?.whatsapp) {
          window.open(`https://wa.me/${data.contact.whatsapp.replace(/[^0-9]/g, '')}`, '_blank')
        }
      } catch {}
    })
  }

  const handleConcierge = () => {
    withAuth(() => setConciergeOpen(true))
  }

  return (
    <>
      <ContactSection listing={venue} type="venue" onConciergeClick={handleConcierge} />
      <RelatedListings title="People Also Viewed" items={related} type="venue" categorySlug={category} />
      <ConciergeModal isOpen={conciergeOpen} onClose={() => setConciergeOpen(false)} listingId={venue.id} listingType="venue" listingTitle={venue.title} />
    </>
  )
}

export function VenueStickyBar({ venue }: { venue: VenueDetail }) {
  const { withAuth } = useLoginGate()

  const handleCall = () => {
    withAuth(async () => {
      try {
        await leadService.create({ venue: venue.id, method: 'call' })
        const { venueService } = await import('@/services/api/venue-service')
        const { data } = await venueService.getBySlugAuth(venue.slug)
        if (data.contact?.phone) {
          window.open(`tel:${data.contact.phone}`, '_self')
        }
      } catch {}
    })
  }

  const handleWhatsApp = () => {
    withAuth(async () => {
      try {
        await leadService.create({ venue: venue.id, method: 'whatsapp' })
        const { venueService } = await import('@/services/api/venue-service')
        const { data } = await venueService.getBySlugAuth(venue.slug)
        if (data.contact?.whatsapp) {
          window.open(`https://wa.me/${data.contact.whatsapp.replace(/[^0-9]/g, '')}`, '_blank')
        }
      } catch {}
    })
  }

  const handleConcierge = () => {
    withAuth(() => {
      window.dispatchEvent(new CustomEvent('open-concierge-modal'))
    })
  }

  return (
    <div className="fixed bottom-0 w-full z-50 bg-[var(--color-surface)]/90 backdrop-blur-xl py-3 md:py-4 px-4 sm:px-6 lg:px-8 border-t border-[var(--color-outline-variant)]/10 shadow-[0_-10px_40px_rgba(0,0,0,0.05)]">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4 md:gap-6">
        {venue.budget_min && (
          <div className="hidden md:block">
            <span className="text-xs uppercase tracking-widest text-[var(--color-on-surface-variant)] block mb-1">Estimated Base Rate</span>
            <span className="font-headline text-xl md:text-2xl text-amber-900">
              ₹{Number(venue.budget_min).toLocaleString('en-IN')}
              <span className="text-sm font-body font-normal text-[var(--color-on-surface-variant)]"> / event</span>
            </span>
          </div>
        )}
        <div className="flex items-center gap-3 md:gap-4 w-full md:w-auto">
          <button
            onClick={handleCall}
            className="btn-ghost flex-1 md:flex-none flex items-center justify-center gap-2 px-4 md:px-6 py-3 rounded-sm text-xs uppercase tracking-widest"
          >
            <span className="material-symbols-outlined text-sm">call</span>
            Call
          </button>
          <button
            onClick={handleWhatsApp}
            className="flex-1 md:flex-none flex items-center justify-center gap-2 border border-[#25D366]/30 text-[#075E54] px-4 md:px-6 py-3 rounded-sm text-xs uppercase tracking-widest hover:bg-[#25D366]/5 transition-colors"
          >
            <span className="material-symbols-outlined text-sm">chat</span>
            WhatsApp
          </button>
          <button
            onClick={handleConcierge}
            className="btn-gold flex-[2] md:flex-none px-6 md:px-10 py-3 rounded-sm text-xs tracking-widest shadow-lg shadow-[var(--color-primary)]/20"
          >
            Get Lowest Rate
          </button>
        </div>
      </div>
    </div>
  )
}
