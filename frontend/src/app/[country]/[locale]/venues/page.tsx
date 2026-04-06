import type { Metadata } from 'next'
import { venueService, type VenueFilters } from '@/services/api/venue-service'
import { ListingGrid } from '@/components/listing/listing-grid'
import { FilterSidebar } from '@/components/listing/filter-sidebar'
import { SortBar } from '@/components/listing/sort-bar'
import { Pagination } from '@/components/shared/ui/pagination'

export const metadata: Metadata = {
  title: 'Discovery Venues | Aagosh',
  description: 'Handpicked editorial selection of breathtaking wedding destinations and event venues.',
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
    <div className="pt-8 pb-20 min-h-screen max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row gap-12">
      <FilterSidebar config={{ budget: true, capacity: true, rooms: true, rating: true, city: true, featured: true, type: 'venue' }} />

      <section className="flex-1">
        {/* Header */}
        <header className="mb-12 flex flex-col md:flex-row justify-between md:items-end gap-4">
          <div className="max-w-xl">
            <h1 className="font-headline text-4xl md:text-5xl text-[var(--color-on-surface)] mb-4">
              Discovery <span className="italic text-[var(--color-primary)]">Venues</span>
            </h1>
            <p className="text-[var(--color-secondary)] leading-relaxed text-sm">
              Handpicked editorial selection of breathtaking wedding destinations. From historic villas to modern architectural marvels.
            </p>
          </div>
          <SortBar count={data.count} />
        </header>

        <ListingGrid items={data.results} type="venue" categorySlug="all" />
        <Pagination count={data.count} />

        {/* SEO Content */}
        <footer className="mt-24 pt-16 border-t border-[var(--color-outline-variant)]/20">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
            <div className="space-y-6">
              <h3 className="font-headline italic text-2xl md:text-3xl text-[var(--color-on-surface)]">Curated Wedding Destinations</h3>
              <p className="text-[var(--color-secondary)] leading-relaxed text-sm">
                Aagosh is more than a directory; it is a digital curator for the most discerning couples. Finding the perfect wedding venue is the cornerstone of your journey. Every venue featured on Aagosh undergoes a rigorous vetting process, ensuring that catering quality, hospitality standards, and aesthetic integrity meet our editorial benchmarks.
              </p>
            </div>
            <div className="space-y-6">
              <h3 className="font-headline italic text-2xl md:text-3xl text-[var(--color-on-surface)]">Strategic Planning &amp; Concierge</h3>
              <p className="text-[var(--color-secondary)] leading-relaxed text-sm">
                Navigating capacities, alcoholic beverage policies, and in-house catering logistics can be overwhelming. Our Concierge service provides direct access to venue specialists who can negotiate exclusivity terms and coordinate vendor site visits. Luxury is defined by the ease of selection.
              </p>
            </div>
          </div>
        </footer>
      </section>
    </div>
  )
}
