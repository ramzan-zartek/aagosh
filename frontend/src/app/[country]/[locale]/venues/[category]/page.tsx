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
    title: `${title} | Aagosh`,
    description: `Discover the finest ${title.toLowerCase()} for your event. Compare prices, capacity, and reviews.`,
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
    <div className="pt-8 pb-20 min-h-screen max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row gap-12">
      <FilterSidebar config={{ budget: true, capacity: true, rooms: true, rating: true, city: true, subcategory: true, featured: true, type: 'venue' }} />

      <section className="flex-1">
        <header className="mb-12 flex flex-col md:flex-row justify-between md:items-end gap-4">
          <div className="max-w-xl">
            <h1 className="font-headline text-4xl md:text-5xl text-[var(--color-on-surface)] mb-4">
              Discovery <span className="italic text-[var(--color-primary)]">{title}</span>
            </h1>
            <p className="text-[var(--color-secondary)] leading-relaxed text-sm">
              Handpicked editorial selection of the finest {title.toLowerCase()} for your celebration.
            </p>
          </div>
          <SortBar count={data.count} />
        </header>

        <ListingGrid items={data.results} type="venue" categorySlug={category} />
        <Pagination count={data.count} />

        <footer className="mt-24 pt-16 border-t border-[var(--color-outline-variant)]/20">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
            <div className="space-y-6">
              <h3 className="font-headline italic text-2xl md:text-3xl text-[var(--color-on-surface)]">Curated {title}</h3>
              <p className="text-[var(--color-secondary)] leading-relaxed text-sm">
                Every {title.toLowerCase()} venue on Aagosh is personally vetted by our editorial team. We ensure the highest standards of hospitality, catering quality, and aesthetic integrity for your most celebrated moments.
              </p>
            </div>
            <div className="space-y-6">
              <h3 className="font-headline italic text-2xl md:text-3xl text-[var(--color-on-surface)]">Strategic Planning &amp; Concierge</h3>
              <p className="text-[var(--color-secondary)] leading-relaxed text-sm">
                Our Concierge service provides direct access to venue specialists who can negotiate exclusivity terms, coordinate vendor site visits, and ensure your event receives the attention it deserves.
              </p>
            </div>
          </div>
        </footer>
      </section>
    </div>
  )
}
