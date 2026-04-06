import Link from 'next/link'
import Image from 'next/image'
import type { VenueListItem, VendorListItem } from '@/types'
import { getImageUrl } from '@/utils/image'

interface FeaturedSectionProps {
  title: string
  viewAllLink: string
  items: (VenueListItem | VendorListItem)[]
  type: 'venue' | 'vendor'
}

export function FeaturedSection({ title, viewAllLink, items, type }: FeaturedSectionProps) {
  if (items.length === 0) return null

  const isVenue = type === 'venue'

  return (
    <section className="py-16 md:py-24 space-y-12">
      <div className="flex justify-between items-end">
        <div className="space-y-2">
          <h2 className="font-headline italic text-3xl md:text-4xl text-[var(--color-on-surface)]">{title}</h2>
          <p className="text-[var(--color-secondary)] font-body text-sm">
            {isVenue
              ? 'The masters of celebration, ready to host your most cherished moments.'
              : 'The masters of their craft, ready to elevate your event.'}
          </p>
        </div>
        <Link
          href={viewAllLink}
          className="hidden md:block text-[var(--color-primary)] tracking-widest uppercase text-xs font-bold border-b border-[var(--color-primary)]/30 pb-1 hover:border-[var(--color-primary)] transition-colors"
        >
          View All
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {items.slice(0, 8).map((item) => {
          const categorySlug = item.category_name?.toLowerCase().replace(/\s+/g, '-') || 'all'
          const detailPath = isVenue
            ? `/in/en/venues/${categorySlug}/${item.slug}`
            : `/in/en/vendors/${categorySlug}/${item.slug}`

          return (
            <Link key={item.id} href={detailPath} className="group cursor-pointer space-y-4">
              <div className="aspect-[4/5] overflow-hidden rounded-md relative bg-[var(--color-surface-container)]">
                {item.primary_image ? (
                  <Image
                    src={getImageUrl(item.primary_image.image)}
                    alt={item.title}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                    unoptimized
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[var(--color-outline)]">
                    <span className="material-symbols-outlined text-4xl">image</span>
                  </div>
                )}
                <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors" />
                {/* Price overlay */}
                {item.budget_min && (
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-4">
                    <p className="font-headline text-lg text-white">
                      ₹{Number(item.budget_min).toLocaleString('en-IN')}
                    </p>
                  </div>
                )}
              </div>
              <div className="space-y-1">
                <h4 className="font-headline italic text-lg text-[var(--color-on-surface)] group-hover:text-[var(--color-primary)] transition-colors">
                  {item.title}
                </h4>
                <div className="flex items-center justify-between">
                  <p className="text-[10px] tracking-[0.2em] uppercase text-[var(--color-secondary)]">
                    {item.city_name}
                  </p>
                  {parseFloat(item.rating) > 0 && (
                    <span className="flex items-center gap-1 text-xs text-[var(--color-outline)]">
                      <span className="material-symbols-outlined text-[14px] text-amber-500" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                      {item.rating}
                    </span>
                  )}
                </div>
              </div>
            </Link>
          )
        })}
      </div>

      <div className="text-center md:hidden">
        <Link
          href={viewAllLink}
          className="text-[var(--color-primary)] tracking-widest uppercase text-xs font-bold border-b border-[var(--color-primary)]/30 pb-1"
        >
          View All
        </Link>
      </div>
    </section>
  )
}
