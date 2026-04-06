'use client'

import { useState } from 'react'
import { ContactSection } from '@/components/detail/contact-section'
import { ConciergeModal } from '@/components/detail/concierge-modal'
import { RelatedListings } from '@/components/detail/related-listings'
import type { VenueDetail, VenueListItem } from '@/types'

export function VenueDetailClient({ venue, category, related }: { venue: VenueDetail; category: string; related: VenueListItem[] }) {
  const [conciergeOpen, setConciergeOpen] = useState(false)

  return (
    <>
      <ContactSection listing={venue} type="venue" onConciergeClick={() => setConciergeOpen(true)} />
      <RelatedListings title="People Also Viewed" items={related} type="venue" categorySlug={category} />
      <ConciergeModal isOpen={conciergeOpen} onClose={() => setConciergeOpen(false)} listingId={venue.id} listingType="venue" listingTitle={venue.title} />
    </>
  )
}
