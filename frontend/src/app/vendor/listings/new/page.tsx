'use client'

import { useState, useRef } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { ListingForm } from '@/components/vendor/listing-form'
import { vendorPortalService } from '@/services/api/vendor-portal-service'
import type { VendorListingCreate } from '@/types/vendor-portal'

export default function NewListingPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const listingType = (searchParams.get('type') as 'venue' | 'vendor') || 'vendor'
  const [queuedFiles, setQueuedFiles] = useState<File[]>([])
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleAddFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    if (files.length > 0) {
      setQueuedFiles((prev) => [...prev, ...files])
    }
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleRemoveFile = (index: number) => {
    setQueuedFiles((prev) => prev.filter((_, i) => i !== index))
  }

  const handleSubmit = async (data: VendorListingCreate) => {
    let createdId: number

    if (listingType === 'venue') {
      const res = await vendorPortalService.createVenue(data)
      createdId = res.data.id
    } else {
      const res = await vendorPortalService.createVendorListing(data)
      createdId = res.data.id
    }

    if (queuedFiles.length > 0) {
      setUploading(true)
      for (let i = 0; i < queuedFiles.length; i++) {
        setUploadProgress(`Uploading image ${i + 1} of ${queuedFiles.length}...`)
        try {
          if (listingType === 'venue') {
            await vendorPortalService.uploadVenueImage(createdId, queuedFiles[i], i === 0, i)
          } else {
            await vendorPortalService.uploadVendorImage(createdId, queuedFiles[i], i === 0, i)
          }
        } catch {}
      }
      setUploading(false)
      setUploadProgress('')
    }

    router.push('/vendor/listings')
  }

  const typeLabel = listingType === 'venue' ? 'Venue' : 'Service'

  return (
    <section className="max-w-5xl w-full mx-auto px-6 py-12 flex-1">
      {/* Breadcrumb */}
      <div className="mb-12">
        <nav className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-stone-400 mb-4 font-bold">
          <Link href="/vendor/dashboard" className="hover:text-[var(--color-primary)] transition-colors">Dashboard</Link>
          <span className="material-symbols-outlined text-[12px]">chevron_right</span>
          <Link href="/vendor/listings" className="hover:text-[var(--color-primary)] transition-colors">Listings</Link>
          <span className="material-symbols-outlined text-[12px]">chevron_right</span>
          <span className="text-[var(--color-on-surface)]">Create New {typeLabel} Listing</span>
        </nav>
        <h1 className="font-headline text-4xl md:text-5xl text-[var(--color-on-surface)] mb-2">
          Create New {typeLabel} Listing
        </h1>
        <p className="text-[var(--color-on-surface-variant)] max-w-xl italic">
          Craft a captivating experience for your future guests by providing meticulous details of your elegant {typeLabel.toLowerCase()}.
        </p>
      </div>

      <div className="space-y-16">
        {/* Image Gallery Section */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-4">
            <h3 className="font-headline text-xl text-[var(--color-on-surface)] mb-2">Image Gallery</h3>
            <p className="text-sm text-[var(--color-on-surface-variant)] leading-relaxed">
              High-resolution imagery is the heartbeat of your listing. Upload at least 5 images.
            </p>
          </div>
          <div className="md:col-span-8">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {queuedFiles.map((file, i) => (
                <div key={i} className={`relative aspect-square rounded-xl overflow-hidden group cursor-pointer ${i === 0 ? 'border-2 border-[var(--color-primary)] shadow-lg' : ''}`}>
                  <Image
                    src={URL.createObjectURL(file)}
                    alt={file.name}
                    fill
                    unoptimized
                    className="object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  {i === 0 && (
                    <div className="absolute top-3 left-3 bg-[var(--color-primary)] text-white text-[10px] font-bold px-2 py-1 uppercase tracking-widest rounded-sm">
                      Primary
                    </div>
                  )}
                  <button
                    onClick={() => handleRemoveFile(i)}
                    type="button"
                    className="absolute top-3 right-3 w-8 h-8 bg-black/40 backdrop-blur-md rounded-full text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <span className="material-symbols-outlined text-sm">close</span>
                  </button>
                </div>
              ))}

              {/* Add photo slot */}
              <div
                onClick={() => fileInputRef.current?.click()}
                className="aspect-square border-2 border-dashed border-[var(--color-outline-variant)] rounded-xl flex flex-col items-center justify-center text-stone-400 hover:border-[var(--color-primary-container)] hover:text-[var(--color-primary)] transition-all cursor-pointer bg-[var(--color-surface-container-low)] group"
              >
                <span className="material-symbols-outlined text-3xl group-hover:scale-110 transition-transform">add_photo_alternate</span>
                <span className="text-[10px] uppercase tracking-widest mt-2 font-bold">Add Photo</span>
              </div>
            </div>

            {uploading && (
              <p className="text-sm text-[var(--color-primary)] mt-3 font-medium">{uploadProgress}</p>
            )}
            {queuedFiles.length > 0 && (
              <p className="text-xs text-[var(--color-on-surface-variant)] mt-2">
                {queuedFiles.length} image{queuedFiles.length !== 1 ? 's' : ''} queued. First image will be set as primary.
              </p>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleAddFiles}
              className="hidden"
            />
          </div>
        </div>

        <div className="h-px bg-[var(--color-outline-variant)]/30" />

        {/* Listing Form */}
        <ListingForm listingType={listingType} onSubmit={handleSubmit} skipRedirect />
      </div>
    </section>
  )
}
