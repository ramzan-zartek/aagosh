'use client'

import { useSearchParams } from 'next/navigation'
import { ListingForm } from '@/components/vendor/listing-form'
import { vendorPortalService } from '@/services/api/vendor-portal-service'
import type { VendorListingCreate } from '@/types/vendor-portal'

export default function NewListingPage() {
  const searchParams = useSearchParams()
  const listingType = (searchParams.get('type') as 'venue' | 'vendor') || 'vendor'

  const handleSubmit = async (data: VendorListingCreate) => {
    if (listingType === 'venue') {
      await vendorPortalService.createVenue(data)
    } else {
      await vendorPortalService.createVendorListing(data)
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">New {listingType === 'venue' ? 'Venue' : 'Service'} Listing</h1>
      <ListingForm listingType={listingType} onSubmit={handleSubmit} />
    </div>
  )
}
