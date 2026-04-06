import Link from 'next/link'
import Image from 'next/image'
import type { VenueListItem, VendorListItem } from '@/types'
import { getImageUrl } from '@/utils/image'

interface RelatedListingsProps {
  title: string
  items: (VenueListItem | VendorListItem)[]
  type: 'venue' | 'vendor'
  categorySlug: string
}

export function RelatedListings({ title, items, type, categorySlug }: RelatedListingsProps) {
  if (items.length === 0) return null
  const basePath = type === 'venue' ? '/in/en/venues' : '/in/en/vendors'

  return (
    <section className="mt-8">
      <h4 className="text-xs uppercase tracking-widest font-bold text-[var(--color-on-surface)] mb-6">{title}</h4>
      <div className="space-y-4">
        {items.slice(0, 4).map((item) => (
          <Link
            key={item.id}
            href={`${basePath}/${categorySlug}/${item.slug}`}
            className="flex gap-4 items-center bg-white p-2 rounded-lg group cursor-pointer hover:shadow-sm transition-shadow"
          >
            <div className="relative w-16 h-16 rounded-md overflow-hidden shrink-0 bg-[var(--color-surface-container)]">
              {item.primary_image ? (
                <Image src={getImageUrl(item.primary_image.image)} alt={item.title} fill className="object-cover" unoptimized />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <span className="material-symbols-outlined text-sm text-[var(--color-outline-variant)]">image</span>
                </div>
              )}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-[var(--color-on-surface)] truncate group-hover:text-[var(--color-primary)] transition-colors">
                {item.title}
              </p>
              <p className="text-xs text-[var(--color-on-surface-variant)]">{item.city_name}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}
