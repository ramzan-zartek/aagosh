'use client'

import { useState } from 'react'
import { ContactSection } from '@/components/detail/contact-section'
import { ConciergeModal } from '@/components/detail/concierge-modal'
import { RelatedListings } from '@/components/detail/related-listings'
import type { VendorDetail, VendorListItem } from '@/types'

export function VendorDetailClient({ vendor, category, related }: { vendor: VendorDetail; category: string; related: VendorListItem[] }) {
  const [conciergeOpen, setConciergeOpen] = useState(false)

  return (
    <>
      <ContactSection listing={vendor} type="vendor" onConciergeClick={() => setConciergeOpen(true)} />
      <RelatedListings title="People Also Viewed" items={related} type="vendor" categorySlug={category} />
      <ConciergeModal isOpen={conciergeOpen} onClose={() => setConciergeOpen(false)} listingId={vendor.id} listingType="vendor" listingTitle={vendor.title} />
    </>
  )
}
