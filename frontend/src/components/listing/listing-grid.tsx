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
      <div className="text-center py-16 text-gray-500">
        <p className="text-lg">No results found</p>
        <p className="text-sm mt-1">Try adjusting your filters</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {items.map((item) => (
        <ListingCard key={item.id} item={item} type={type} categorySlug={categorySlug} />
      ))}
    </div>
  )
}
