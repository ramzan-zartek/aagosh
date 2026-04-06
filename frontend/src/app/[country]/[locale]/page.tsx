import { categoryService } from '@/services/api/category-service'
import { venueService } from '@/services/api/venue-service'
import { vendorService } from '@/services/api/vendor-service'
import { bannerService } from '@/services/api/banner-service'
import { HeroSearch } from '@/components/home/hero-search'
import { CategoryGrid } from '@/components/home/category-grid'
import { FeaturedSection } from '@/components/home/featured-section'
import { BannerCarousel } from '@/components/home/banner-carousel'

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string>>
}) {
  const params = await searchParams
  const cityFilter = params.city || ''

  const [venueCategories, vendorCategories, featuredVenues, featuredVendors, banners] = await Promise.all([
    categoryService.list('venue').then((r) => r.data.results).catch(() => []),
    categoryService.list('vendor').then((r) => r.data.results).catch(() => []),
    venueService.list({ city: cityFilter || undefined, ordering: '-rating', page: 1 }).then((r) => r.data.results.slice(0, 8)).catch(() => []),
    vendorService.list({ city: cityFilter || undefined, ordering: '-rating', page: 1 }).then((r) => r.data.results.slice(0, 8)).catch(() => []),
    bannerService.list().then((r) => r.data).catch(() => []),
  ])

  return (
    <>
      <HeroSearch />

      {/* Signature Venues */}
      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <FeaturedSection title="Signature Venues" viewAllLink="/in/en/venues" items={featuredVenues} type="venue" />
      </div>

      {/* Venue Categories */}
      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <CategoryGrid title="Discover Your Canvas" categories={venueCategories} basePath="/in/en/venues" />
      </div>

      {/* Concierge / Banner CTA */}
      <BannerCarousel banners={banners} />

      {/* Artisan Vendors */}
      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <FeaturedSection title="Artisan Vendors" viewAllLink="/in/en/vendors" items={featuredVendors} type="vendor" />
      </div>

      {/* Vendor Categories */}
      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <CategoryGrid title="Vendor Services" categories={vendorCategories} basePath="/in/en/vendors" />
      </div>
    </>
  )
}
