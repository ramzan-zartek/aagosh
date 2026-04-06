import type { Metadata } from 'next'
import { venueService, type VenueFilters } from '@/services/api/venue-service'
import { ListingGrid } from '@/components/listing/listing-grid'
import { FilterSidebar } from '@/components/listing/filter-sidebar'
import { SortBar } from '@/components/listing/sort-bar'
import { Pagination } from '@/components/shared/ui/pagination'

export const metadata: Metadata = {
  title: 'Venues | EZvenues',
  description: 'Find the best venues for your event — wedding halls, banquet halls, resorts and more.',
}

export default async function VenuesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string>>
}) {
  const params = await searchParams
  const filters: VenueFilters = {
    search: params.search,
    city: params.city,
    budget_min: params.budget_min ? Number(params.budget_min) : undefined,
    budget_max: params.budget_max ? Number(params.budget_max) : undefined,
    capacity_min: params.capacity_min ? Number(params.capacity_min) : undefined,
    capacity_max: params.capacity_max ? Number(params.capacity_max) : undefined,
    rooms_min: params.rooms_min ? Number(params.rooms_min) : undefined,
    rating_min: params.rating_min ? Number(params.rating_min) : undefined,
    ordering: params.ordering,
    page: params.page ? Number(params.page) : undefined,
  }

  const { data } = await venueService.list(filters).catch(() => ({
    data: { count: 0, next: null, previous: null, results: [] },
  }))

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold mb-6">Venues</h1>
      <div className="flex flex-col lg:flex-row gap-8">
        <FilterSidebar config={{ budget: true, capacity: true, rooms: true, rating: true, city: true, featured: true, type: 'venue' }} />
        <div className="flex-1">
          <SortBar count={data.count} />
          <ListingGrid items={data.results} type="venue" categorySlug="all" />
          <Pagination count={data.count} />
        </div>
      </div>
    </div>
  )
}
