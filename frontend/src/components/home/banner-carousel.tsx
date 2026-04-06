'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import type { Banner } from '@/types'
import { getImageUrl } from '@/utils/image'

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
    <section className="bg-[var(--color-surface-container-low)] py-24 md:py-32 overflow-hidden -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-screen-xl mx-auto flex flex-col md:flex-row items-center gap-12 md:gap-16">
        {/* Image side */}
        <div className="w-full md:w-1/2 relative">
          <div className="relative z-10 rounded-xl overflow-hidden shadow-2xl aspect-[4/3]">
            <a href={banner.link || '#'} target={banner.link ? '_blank' : undefined} rel="noopener">
              <Image
                src={getImageUrl(banner.image)}
                alt={banner.title}
                fill
                className="object-cover"
                unoptimized
              />
            </a>
          </div>
          <div className="absolute -bottom-10 -right-10 w-64 h-64 bg-[var(--color-primary-container)]/20 rounded-full blur-3xl z-0" />
        </div>

        {/* Text side */}
        <div className="w-full md:w-1/2 space-y-8">
          <div className="flex items-center gap-4">
            <span className="w-12 h-px bg-[var(--color-primary)]" />
            <span className="tracking-[0.4em] uppercase text-xs text-[var(--color-primary)] font-bold">
              The Concierge Service
            </span>
          </div>
          <h2 className="font-headline italic text-4xl md:text-5xl leading-tight text-[var(--color-on-surface)]">
            Get the Lowest Rate <br /> Guaranteed.
          </h2>
          <p className="text-[var(--color-secondary)] leading-relaxed text-base md:text-lg">
            Our bespoke concierge team negotiates directly with vendors to secure exclusive pricing you will not find anywhere else. Let us handle the logistics while you focus on the celebration.
          </p>
          <div className="grid grid-cols-2 gap-8 pt-4">
            <div className="space-y-2">
              <h4 className="font-bold text-[var(--color-on-surface)] uppercase tracking-wider text-xs">Best Price</h4>
              <p className="text-sm text-[var(--color-secondary)]">Up to 20% off standard marketplace rates.</p>
            </div>
            <div className="space-y-2">
              <h4 className="font-bold text-[var(--color-on-surface)] uppercase tracking-wider text-xs">Verified Quality</h4>
              <p className="text-sm text-[var(--color-secondary)]">Every vendor is personally vetted by our curators.</p>
            </div>
          </div>
          <button className="btn-gold px-10 py-4 rounded-sm flex items-center gap-4 group">
            <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>support_agent</span>
            <span className="tracking-widest uppercase text-xs font-bold">Request Concierge</span>
          </button>

          {/* Carousel indicators */}
          {banners.length > 1 && (
            <div className="flex gap-2 pt-4">
              {banners.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrent(i)}
                  className={`w-2 h-2 rounded-full transition ${i === current ? 'bg-[var(--color-primary)]' : 'bg-[var(--color-outline-variant)]'}`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
