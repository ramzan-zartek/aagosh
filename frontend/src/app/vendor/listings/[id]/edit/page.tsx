'use client'

import { use } from 'react'
import { useSearchParams } from 'next/navigation'
import useSWR, { mutate } from 'swr'
import { vendorPortalService } from '@/services/api/vendor-portal-service'
import { ListingForm } from '@/components/vendor/listing-form'
import { ImageManager } from '@/components/vendor/image-manager'
import { ListingStatusBadge } from '@/components/vendor/listing-status-badge'
import type { VendorListingCreate } from '@/types/vendor-portal'

export default function EditListingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const searchParams = useSearchParams()
  const listingType = (searchParams.get('type') as 'venue' | 'vendor') || 'vendor'
  const listingId = Number(id)

  const swrKey = `vendor-listing-${listingType}-${listingId}`
  const { data: listing, isLoading } = useSWR(swrKey, () => {
    if (listingType === 'venue') return vendorPortalService.getVenue(listingId).then((r) => r.data)
    return vendorPortalService.getVendorListing(listingId).then((r) => r.data)
  })

  if (isLoading) return <p className="text-gray-500 py-8">Loading...</p>
  if (!listing) return <p className="text-gray-500 py-8">Listing not found</p>

  const initialData: Partial<VendorListingCreate> & { id?: number } = {
    ...listing,
    budget_min: listing.budget_min != null ? Number(listing.budget_min) : null,
    budget_max: listing.budget_max != null ? Number(listing.budget_max) : null,
  }

  const handleSubmit = async (data: VendorListingCreate) => {
    if (listingType === 'venue') await vendorPortalService.updateVenue(listingId, data)
    else await vendorPortalService.updateVendorListing(listingId, data)
  }

  const handleUpload = async (file: File, isPrimary: boolean) => {
    if (listingType === 'venue') await vendorPortalService.uploadVenueImage(listingId, file, isPrimary)
    else await vendorPortalService.uploadVendorImage(listingId, file, isPrimary)
    mutate(swrKey)
  }

  const handleDeleteImage = async (imageId: number) => {
    if (listingType === 'venue') await vendorPortalService.deleteVenueImage(listingId, imageId)
    else await vendorPortalService.deleteVendorImage(listingId, imageId)
    mutate(swrKey)
  }

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <h1 className="text-2xl font-bold">Edit Listing</h1>
        <ListingStatusBadge status={listing.status} />
      </div>
      {listing.status === 'rejected' && listing.rejection_reason && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl">
          <p className="text-sm font-medium text-red-700">Rejection Reason:</p>
          <p className="text-sm text-red-600 mt-1">{listing.rejection_reason}</p>
        </div>
      )}
      <div className="space-y-6">
        <ImageManager images={listing.images || []} onUpload={handleUpload} onDelete={handleDeleteImage} />
        <ListingForm initialData={initialData} listingType={listingType} onSubmit={handleSubmit} />
      </div>
    </div>
  )
}
