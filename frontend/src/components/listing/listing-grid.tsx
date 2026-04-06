import type { VenueListItem, VendorListItem } from '@/types'
import { ListingCard } from './listing-card'

interface ListingGridProps {
  items: (VenueListItem | VendorListItem)[]
  type: 'venue' | 'vendor'
  categorySlug: string
}

export function ListingGrid({ items, type, categorySlug }: ListingGridProps) {
  if (items.length === 0) {
    return (
      <div className="text-center py-24">
        <span className="material-symbols-outlined text-5xl text-[var(--color-outline-variant)] mb-4">search_off</span>
        <p className="font-headline italic text-xl text-[var(--color-on-surface)]">No results found</p>
        <p className="text-sm text-[var(--color-secondary)] mt-2">Try adjusting your filters to discover more options</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-16">
      {items.map((item, index) => (
        <div key={item.id} className={index % 2 === 1 ? 'md:mt-16' : ''}>
          <ListingCard item={item} type={type} categorySlug={categorySlug} />
        </div>
      ))}
    </div>
  )
}
