import Link from 'next/link'
import Image from 'next/image'
import type { VenueListItem, VendorListItem } from '@/types'

interface FeaturedSectionProps {
  title: string
  viewAllLink: string
  items: (VenueListItem | VendorListItem)[]
  type: 'venue' | 'vendor'
}

export function FeaturedSection({ title, viewAllLink, items, type }: FeaturedSectionProps) {
  if (items.length === 0) return null

  return (
    <section className="py-12">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">{title}</h2>
        <Link href={viewAllLink} className="text-[var(--color-primary)] hover:underline text-sm font-medium">View All</Link>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {items.map((item) => {
          const categorySlug = item.category_name?.toLowerCase().replace(/\s+/g, '-') || 'all'
          const detailPath = type === 'venue'
            ? `/in/en/venues/${categorySlug}/${item.slug}`
            : `/in/en/vendors/${categorySlug}/${item.slug}`

          return (
            <Link key={item.id} href={detailPath} className="group">
              <div className="relative aspect-[4/3] bg-gray-100 rounded-xl overflow-hidden mb-3">
                {item.primary_image ? (
                  <Image src={item.primary_image.image} alt={item.title} fill className="object-cover group-hover:scale-105 transition-transform duration-300" unoptimized />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">No Image</div>
                )}
              </div>
              <h3 className="font-medium text-gray-900 group-hover:text-[var(--color-primary)]">{item.title}</h3>
              <div className="flex items-center gap-2 mt-1 text-sm text-gray-500">
                <span>{item.city_name}</span>
                {item.rating && parseFloat(item.rating) > 0 && (
                  <><span>|</span><span className="text-yellow-500">★ {item.rating}</span></>
                )}
              </div>
              {item.budget_min && (
                <p className="text-sm text-gray-600 mt-1">Starting from ₹{Number(item.budget_min).toLocaleString('en-IN')}</p>
              )}
            </Link>
          )
        })}
      </div>
    </section>
  )
}
