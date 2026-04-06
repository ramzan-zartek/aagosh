'use client'

import { useState, useRef } from 'react'
import Image from 'next/image'
import { getImageUrl } from '@/utils/image'

interface ManagedImage {
  id: number
  image: string
  is_primary: boolean
  order: number
}

interface ImageManagerProps {
  images: ManagedImage[]
  onUpload: (file: File, isPrimary: boolean) => Promise<void>
  onDelete: (imageId: number) => Promise<void>
}

export function ImageManager({ images, onUpload, onDelete }: ImageManagerProps) {
  const [uploading, setUploading] = useState(false)
  const [deleting, setDeleting] = useState<number | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try { await onUpload(file, images.length === 0) } catch {}
    setUploading(false)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleDelete = async (imageId: number) => {
    setDeleting(imageId)
    try { await onDelete(imageId) } catch {}
    setDeleting(null)
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <h3 className="font-semibold mb-4">Images</h3>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 mb-4">
        {images.map((img) => (
          <div key={img.id} className="relative group aspect-[4/3] rounded-lg overflow-hidden bg-gray-100">
            <Image src={getImageUrl(img.image)} alt="" fill unoptimized className="object-cover" />
            {img.is_primary && (
              <span className="absolute top-1 left-1 bg-[var(--color-primary)] text-white text-xs px-1.5 py-0.5 rounded">Primary</span>
            )}
            <button onClick={() => handleDelete(img.id)} disabled={deleting === img.id}
              className="absolute top-1 right-1 bg-red-500 text-white w-6 h-6 rounded-full text-xs opacity-0 group-hover:opacity-100 transition disabled:opacity-50">
              ✕
            </button>
          </div>
        ))}
      </div>
      <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
      <button onClick={() => fileInputRef.current?.click()} disabled={uploading}
        className="px-4 py-2 border border-dashed border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-50 transition w-full">
        {uploading ? 'Uploading...' : '+ Upload Image'}
      </button>
    </div>
  )
}
