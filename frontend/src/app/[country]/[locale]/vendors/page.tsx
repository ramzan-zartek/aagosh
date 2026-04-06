import type { Metadata } from 'next'
import { vendorService, type VendorFilters } from '@/services/api/vendor-service'
import { ListingGrid } from '@/components/listing/listing-grid'
import { FilterSidebar } from '@/components/listing/filter-sidebar'
import { SortBar } from '@/components/listing/sort-bar'
import { Pagination } from '@/components/shared/ui/pagination'

export const metadata: Metadata = {
  title: 'Artisan Vendors | Aagosh',
  description: 'Discover the finest artisan vendors for your event -- photographers, caterers, decorators and more.',
}

export default async function VendorsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string>>
}) {
  const params = await searchParams
  const filters: VendorFilters = {
    search: params.search,
    city: params.city,
    budget_min: params.budget_min ? Number(params.budget_min) : undefined,
    budget_max: params.budget_max ? Number(params.budget_max) : undefined,
    rating_min: params.rating_min ? Number(params.rating_min) : undefined,
    is_verified: params.is_verified === 'true' ? true : undefined,
    ordering: params.ordering,
    page: params.page ? Number(params.page) : undefined,
  }

  const { data } = await vendorService.list(filters).catch(() => ({
    data: { count: 0, next: null, previous: null, results: [] },
  }))

  return (
    <div className="pt-8 pb-20 min-h-screen max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row gap-12">
      <FilterSidebar config={{ budget: true, rating: true, verified: true, city: true, type: 'vendor' }} />

      <section className="flex-1">
        <header className="mb-12 flex flex-col md:flex-row justify-between md:items-end gap-4">
          <div className="max-w-xl">
            <h1 className="font-headline text-4xl md:text-5xl text-[var(--color-on-surface)] mb-4">
              Artisan <span className="italic text-[var(--color-primary)]">Vendors</span>
            </h1>
            <p className="text-[var(--color-secondary)] leading-relaxed text-sm">
              The masters of their craft, ready to elevate your event with world-class artistry and service.
            </p>
          </div>
          <SortBar count={data.count} />
        </header>

        <ListingGrid items={data.results} type="vendor" categorySlug="all" />
        <Pagination count={data.count} />

        <footer className="mt-24 pt-16 border-t border-[var(--color-outline-variant)]/20">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
            <div className="space-y-6">
              <h3 className="font-headline italic text-2xl md:text-3xl text-[var(--color-on-surface)]">Curated Artisan Directory</h3>
              <p className="text-[var(--color-secondary)] leading-relaxed text-sm">
                Every vendor on Aagosh is personally vetted by our editorial team. We ensure the highest standards of craftsmanship, reliability, and aesthetic integrity for your most celebrated moments.
              </p>
            </div>
            <div className="space-y-6">
              <h3 className="font-headline italic text-2xl md:text-3xl text-[var(--color-on-surface)]">Strategic Planning &amp; Concierge</h3>
              <p className="text-[var(--color-secondary)] leading-relaxed text-sm">
                Our Concierge service connects you directly with vendor specialists who can negotiate exclusive terms and coordinate seamless event planning. Let us handle the details while you focus on the celebration.
              </p>
            </div>
          </div>
        </footer>
      </section>
    </div>
  )
}
