'use client'

import { useState, useRef } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Image from 'next/image'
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

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">New {listingType === 'venue' ? 'Venue' : 'Service'} Listing</h1>

      <div className="max-w-2xl mb-6">
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="font-semibold mb-4">Images</h3>

          {queuedFiles.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 mb-4">
              {queuedFiles.map((file, i) => (
                <div key={i} className="relative group aspect-[4/3] rounded-lg overflow-hidden bg-gray-100">
                  <Image src={URL.createObjectURL(file)} alt={file.name} fill unoptimized className="object-cover" />
                  {i === 0 && (
                    <span className="absolute top-1 left-1 bg-[var(--color-primary)] text-white text-xs px-1.5 py-0.5 rounded">Primary</span>
                  )}
                  <button onClick={() => handleRemoveFile(i)}
                    className="absolute top-1 right-1 bg-red-500 text-white w-6 h-6 rounded-full text-xs opacity-0 group-hover:opacity-100 transition">
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}

          {uploading && (
            <p className="text-sm text-blue-600 mb-3">{uploadProgress}</p>
          )}

          <input ref={fileInputRef} type="file" accept="image/*" multiple onChange={handleAddFiles} className="hidden" />
          <button onClick={() => fileInputRef.current?.click()} type="button"
            className="px-4 py-2 border border-dashed border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-50 transition w-full">
            + Add Images
          </button>
          <p className="text-xs text-gray-400 mt-2">First image will be set as primary. You can add more images after creating the listing.</p>
        </div>
      </div>

      <ListingForm listingType={listingType} onSubmit={handleSubmit} skipRedirect />
    </div>
  )
}
