import type { Metadata } from 'next'
import { vendorService, type VendorFilters } from '@/services/api/vendor-service'
import { ListingGrid } from '@/components/listing/listing-grid'
import { FilterSidebar } from '@/components/listing/filter-sidebar'
import { SortBar } from '@/components/listing/sort-bar'
import { Pagination } from '@/components/shared/ui/pagination'

export const metadata: Metadata = {
  title: 'Vendors | EZvenues',
  description: 'Find the best vendors for your event — photographers, caterers, decorators and more.',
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold mb-6">Vendors</h1>
      <div className="flex flex-col lg:flex-row gap-8">
        <FilterSidebar config={{ budget: true, rating: true, verified: true, city: true, type: 'vendor' }} />
        <div className="flex-1">
          <SortBar count={data.count} />
          <ListingGrid items={data.results} type="vendor" categorySlug="all" />
          <Pagination count={data.count} />
        </div>
      </div>
    </div>
  )
}
