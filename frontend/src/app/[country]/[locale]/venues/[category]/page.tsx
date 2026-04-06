import type { Metadata } from 'next'
import { venueService, type VenueFilters } from '@/services/api/venue-service'
import { ListingGrid } from '@/components/listing/listing-grid'
import { FilterSidebar } from '@/components/listing/filter-sidebar'
import { SortBar } from '@/components/listing/sort-bar'
import { Pagination } from '@/components/shared/ui/pagination'

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }): Promise<Metadata> {
  const { category } = await params
  const title = category.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
  return {
    title: `${title} | EZvenues`,
    description: `Find the best ${title.toLowerCase()} for your event. Compare prices, capacity, and reviews.`,
  }
}

export default async function VenueCategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ category: string }>
  searchParams: Promise<Record<string, string>>
}) {
  const { category } = await params
  const sp = await searchParams

  const filters: VenueFilters = {
    category,
    city: sp.city,
    subcategory: sp.subcategory,
    search: sp.search,
    budget_min: sp.budget_min ? Number(sp.budget_min) : undefined,
    budget_max: sp.budget_max ? Number(sp.budget_max) : undefined,
    capacity_min: sp.capacity_min ? Number(sp.capacity_min) : undefined,
    capacity_max: sp.capacity_max ? Number(sp.capacity_max) : undefined,
    rooms_min: sp.rooms_min ? Number(sp.rooms_min) : undefined,
    rating_min: sp.rating_min ? Number(sp.rating_min) : undefined,
    ordering: sp.ordering,
    page: sp.page ? Number(sp.page) : undefined,
  }

  const { data } = await venueService.list(filters).catch(() => ({
    data: { count: 0, next: null, previous: null, results: [] },
  }))

  const title = category.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold mb-6">{title}</h1>
      <div className="flex flex-col lg:flex-row gap-8">
        <FilterSidebar config={{ budget: true, capacity: true, rooms: true, rating: true, city: true, subcategory: true, featured: true, type: 'venue' }} />
        <div className="flex-1">
          <SortBar count={data.count} />
          <ListingGrid items={data.results} type="venue" categorySlug={category} />
          <Pagination count={data.count} />
        </div>
      </div>
    </div>
  )
}
