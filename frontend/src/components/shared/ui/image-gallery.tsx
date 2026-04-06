'use client'

import { useState } from 'react'
import Image from 'next/image'

interface ImageGalleryProps {
  images: { id: number; image: string; is_primary: boolean; order: number }[]
  alt: string
}

export function ImageGallery({ images, alt }: ImageGalleryProps) {
  const [selected, setSelected] = useState(0)

  if (images.length === 0) {
    return (
      <div className="aspect-[16/9] bg-gray-100 rounded-xl flex items-center justify-center text-gray-400">No Images</div>
    )
  }

  return (
    <div>
      <div className="relative aspect-[16/9] bg-gray-100 rounded-xl overflow-hidden mb-3">
        <Image src={images[selected].image} alt={`${alt} - Image ${selected + 1}`} fill className="object-cover" unoptimized />
      </div>
      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-2">
          {images.map((img, i) => (
            <button key={img.id} onClick={() => setSelected(i)}
              className={`relative shrink-0 w-20 h-16 rounded-lg overflow-hidden border-2 ${i === selected ? 'border-[var(--color-primary)]' : 'border-transparent'}`}>
              <Image src={img.image} alt="" fill className="object-cover" unoptimized />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
