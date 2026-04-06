'use client'

import { use } from 'react'
import Link from 'next/link'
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

  if (isLoading) return (
    <div className="flex items-center justify-center py-24">
      <span className="material-symbols-outlined text-4xl text-stone-300 animate-pulse">hourglass_empty</span>
    </div>
  )
  if (!listing) return (
    <div className="py-24 text-center">
      <p className="font-headline text-2xl text-[var(--color-on-surface-variant)]">Listing not found</p>
    </div>
  )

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
    <section className="max-w-5xl w-full mx-auto px-6 py-12 flex-1">
      {/* Breadcrumb */}
      <div className="mb-12">
        <nav className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-stone-400 mb-4 font-bold">
          <Link href="/vendor/dashboard" className="hover:text-[var(--color-primary)] transition-colors">Dashboard</Link>
          <span className="material-symbols-outlined text-[12px]">chevron_right</span>
          <Link href="/vendor/listings" className="hover:text-[var(--color-primary)] transition-colors">Listings</Link>
          <span className="material-symbols-outlined text-[12px]">chevron_right</span>
          <span className="text-[var(--color-on-surface)]">Edit Listing</span>
        </nav>
        <div className="flex items-center gap-4 mb-2">
          <h1 className="font-headline text-4xl md:text-5xl text-[var(--color-on-surface)]">
            {listing.title}
          </h1>
          <ListingStatusBadge status={listing.status} />
        </div>
        <p className="text-[var(--color-on-surface-variant)] max-w-xl italic">
          Update the details of your listing to keep it current and compelling.
        </p>
      </div>

      {/* Rejection reason banner */}
      {listing.status === 'rejected' && listing.rejection_reason && (
        <div className="mb-10 p-5 bg-[var(--color-error)]/8 border-l-4 border-[var(--color-error)] rounded-sm">
          <p className="text-sm font-bold text-[var(--color-error)] uppercase tracking-wider mb-1">Rejection Reason</p>
          <p className="text-sm text-[var(--color-error)]">{listing.rejection_reason}</p>
        </div>
      )}

      <div className="space-y-16">
        {/* Image Gallery */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-4">
            <h3 className="font-headline text-xl text-[var(--color-on-surface)] mb-2">Image Gallery</h3>
            <p className="text-sm text-[var(--color-on-surface-variant)] leading-relaxed">
              Manage your listing photos. High-resolution, warm-toned editorial shots see 45% higher lead conversion.
            </p>
          </div>
          <div className="md:col-span-8">
            <ImageManager
              images={listing.images || []}
              onUpload={handleUpload}
              onDelete={handleDeleteImage}
            />
          </div>
        </div>

        <div className="h-px bg-[var(--color-outline-variant)]/30" />

        {/* Listing Form */}
        <ListingForm initialData={initialData} listingType={listingType} onSubmit={handleSubmit} />
      </div>
    </section>
  )
}
