'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import type { Banner } from '@/types'

export function BannerCarousel({ banners }: { banners: Banner[] }) {
  const [current, setCurrent] = useState(0)

  useEffect(() => {
    if (banners.length <= 1) return
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % banners.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [banners.length])

  if (banners.length === 0) return null

  const banner = banners[current]

  return (
    <section className="py-8">
      <div className="relative rounded-xl overflow-hidden aspect-[3/1] bg-gray-100">
        <a href={banner.link || '#'} target={banner.link ? '_blank' : undefined} rel="noopener">
          <Image src={banner.image} alt={banner.title} fill className="object-cover" unoptimized />
        </a>
        {banners.length > 1 && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2">
            {banners.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrent(i)}
                className={`w-2 h-2 rounded-full transition ${i === current ? 'bg-white' : 'bg-white/50'}`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
