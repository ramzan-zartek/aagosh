'use client'

import { useState } from 'react'
import Image from 'next/image'
import { getImageUrl } from '@/utils/image'

interface ImageGalleryProps {
  images: { id: number; image: string; is_primary: boolean; order: number }[]
  alt: string
}

export function ImageGallery({ images, alt }: ImageGalleryProps) {
  const [selected, setSelected] = useState(0)

  if (images.length === 0) {
    return (
      <div className="aspect-[16/9] bg-[var(--color-surface-container)] rounded-xl flex items-center justify-center">
        <span className="material-symbols-outlined text-5xl text-[var(--color-outline-variant)]">image</span>
      </div>
    )
  }

  const thumbs = images.slice(0, 4)
  const remainingCount = images.length - 4

  return (
    <section className="grid grid-cols-12 gap-3 md:gap-4 h-auto md:h-[520px] lg:h-[620px]">
      {/* Main image */}
      <div className="col-span-12 md:col-span-8 overflow-hidden rounded-xl group relative h-64 md:h-full">
        <Image
          src={getImageUrl(images[selected].image)}
          alt={`${alt} - Image ${selected + 1}`}
          fill
          className="object-cover transition-transform duration-700 group-hover:scale-105"
          unoptimized
        />
        <div className="absolute inset-0 bg-black/5" />
      </div>

      {/* Thumbnail grid */}
      {images.length > 1 && (
        <div className="col-span-12 md:col-span-4 grid grid-cols-4 md:grid-cols-1 md:grid-rows-2 gap-3 md:gap-4 h-24 md:h-full">
          {thumbs.slice(1, 3).map((img, i) => {
            const idx = i + 1
            const isLast = idx === 2 && remainingCount > 0
            return (
              <button
                key={img.id}
                onClick={() => setSelected(idx)}
                className="relative overflow-hidden rounded-xl col-span-2 md:col-span-1 h-full"
              >
                <Image src={getImageUrl(img.image)} alt="" fill className="object-cover" unoptimized />
                {isLast && (
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center cursor-pointer">
                    <span className="text-white font-headline italic text-xl md:text-2xl">
                      +{remainingCount + 1} Photos
                    </span>
                  </div>
                )}
              </button>
            )
          })}
        </div>
      )}

      {/* Thumbnail strip for mobile / more images */}
      {images.length > 3 && (
        <div className="col-span-12 flex gap-2 overflow-x-auto pb-2 md:hidden">
          {images.map((img, i) => (
            <button
              key={img.id}
              onClick={() => setSelected(i)}
              className={`relative shrink-0 w-16 h-12 rounded-lg overflow-hidden border-2 transition-colors ${
                i === selected ? 'border-[var(--color-primary)]' : 'border-transparent'
              }`}
            >
              <Image src={getImageUrl(img.image)} alt="" fill className="object-cover" unoptimized />
            </button>
          ))}
        </div>
      )}
    </section>
  )
}
