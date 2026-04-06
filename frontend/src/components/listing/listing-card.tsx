import Link from 'next/link'
import Image from 'next/image'
import type { VenueListItem, VendorListItem } from '@/types'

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
    <Link href={href} className="group block border border-gray-200 rounded-xl overflow-hidden hover:shadow-lg transition">
      <div className="relative aspect-[4/3] bg-gray-100 overflow-hidden">
        {item.primary_image ? (
          <Image src={item.primary_image.image} alt={item.title} fill className="object-cover group-hover:scale-105 transition-transform duration-300" unoptimized />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">No Image</div>
        )}
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-gray-900 group-hover:text-[var(--color-primary)] line-clamp-1">{item.title}</h3>
        <p className="text-sm text-gray-500 mt-1">{item.city_name}</p>
        <div className="flex items-center justify-between mt-2">
          <div className="text-sm text-gray-600">
            {item.budget_min && <span>₹{Number(item.budget_min).toLocaleString('en-IN')}</span>}
            {item.budget_min && item.budget_max && <span> - </span>}
            {item.budget_max && <span>₹{Number(item.budget_max).toLocaleString('en-IN')}</span>}
          </div>
          {parseFloat(item.rating) > 0 && (
            <span className="text-sm text-yellow-600 font-medium">★ {item.rating}</span>
          )}
        </div>
        {isVenue && venueItem.capacity && (
          <p className="text-xs text-gray-500 mt-1">Up to {venueItem.capacity} guests</p>
        )}
        {'is_verified' in item && item.is_verified && (
          <span className="inline-block mt-2 text-xs text-green-600 bg-green-50 px-2 py-0.5 rounded-full">Verified</span>
        )}
      </div>
    </Link>
  )
}
