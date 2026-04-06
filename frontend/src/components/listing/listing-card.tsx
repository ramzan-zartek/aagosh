import Link from 'next/link'
import Image from 'next/image'
import type { VenueListItem, VendorListItem } from '@/types'
import { getImageUrl } from '@/utils/image'

interface ListingCardProps {
  item: VenueListItem | VendorListItem
  type: 'venue' | 'vendor'
  categorySlug: string
}

export function ListingCard({ item, type, categorySlug }: ListingCardProps) {
  const basePath = type === 'venue' ? '/in/en/venues' : '/in/en/vendors'
  const href = `${basePath}/${categorySlug}/${item.slug}`
  const isVenue = type === 'venue'
  const venueItem = item as VenueListItem

  return (
    <article className="group relative">
      <Link href={href} className="block">
        <div className="relative overflow-hidden rounded-md aspect-[4/5] bg-[var(--color-surface-container-low)] mb-6">
          {item.primary_image ? (
            <Image
              src={getImageUrl(item.primary_image.image)}
              alt={item.title}
              fill
              className="object-cover group-hover:scale-110 transition-transform duration-700"
              unoptimized
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-[var(--color-outline)]">
              <span className="material-symbols-outlined text-4xl">image</span>
            </div>
          )}
        </div>
        <div className="space-y-3">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-[10px] uppercase tracking-widest text-[var(--color-primary)] font-bold mb-1">
                {item.category_name}
              </p>
              <h2 className="font-headline text-xl md:text-2xl group-hover:italic transition-all text-[var(--color-on-surface)]">
                {item.title}
              </h2>
              <p className="text-[var(--color-secondary)] text-sm">{item.city_name}</p>
            </div>
            {item.budget_min && (
              <div className="text-right shrink-0 ml-4">
                <p className="text-[10px] uppercase tracking-widest font-bold text-[var(--color-on-surface)]">Starting from</p>
                <p className="font-headline text-lg text-[var(--color-primary)]">
                  ₹{Number(item.budget_min).toLocaleString('en-IN')}
                </p>
              </div>
            )}
          </div>

          <div className="flex gap-4 pt-2 text-xs text-[var(--color-outline)] border-t border-[var(--color-outline-variant)]/10">
            {isVenue && venueItem.capacity && (
              <span className="flex items-center gap-1">
                <span className="material-symbols-outlined text-[14px]">group</span>
                {venueItem.capacity}
              </span>
            )}
            {parseFloat(item.rating) > 0 && (
              <span className="flex items-center gap-1">
                <span className="material-symbols-outlined text-[14px]">star</span>
                {item.rating}
              </span>
            )}
            {'is_verified' in item && item.is_verified && (
              <span className="flex items-center gap-1 text-[var(--color-primary)]">
                <span className="material-symbols-outlined text-[14px]">verified</span>
                Verified
              </span>
            )}
          </div>

          <button className="btn-ghost mt-4 w-full py-3 text-[10px] uppercase tracking-widest hover:bg-[var(--color-on-surface)] hover:text-white hover:border-[var(--color-on-surface)] transition-all">
            View Details
          </button>
        </div>
      </Link>
    </article>
  )
}
