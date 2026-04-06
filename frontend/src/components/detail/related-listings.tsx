import Link from 'next/link'
import Image from 'next/image'
import type { VenueListItem, VendorListItem } from '@/types'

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
    <section className="mt-12">
      <h2 className="text-xl font-bold mb-4">{title}</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.slice(0, 6).map((item) => (
          <Link key={item.id} href={`${basePath}/${categorySlug}/${item.slug}`}
            className="flex gap-3 p-3 border border-gray-200 rounded-lg hover:shadow-md transition">
            <div className="relative w-20 h-16 bg-gray-100 rounded overflow-hidden shrink-0">
              {item.primary_image ? (
                <Image src={item.primary_image.image} alt={item.title} fill className="object-cover" unoptimized />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-xs text-gray-400">No img</div>
              )}
            </div>
            <div className="min-w-0">
              <h3 className="font-medium text-sm line-clamp-1">{item.title}</h3>
              <p className="text-xs text-gray-500">{item.city_name}</p>
              {parseFloat(item.rating) > 0 && <span className="text-xs text-yellow-600">★ {item.rating}</span>}
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}
