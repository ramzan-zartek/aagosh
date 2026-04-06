import { categoryService } from '@/services/api/category-service'
import { venueService } from '@/services/api/venue-service'
import { vendorService } from '@/services/api/vendor-service'
import { bannerService } from '@/services/api/banner-service'
import { HeroSearch } from '@/components/home/hero-search'
import { CategoryGrid } from '@/components/home/category-grid'
import { FeaturedSection } from '@/components/home/featured-section'
import { BannerCarousel } from '@/components/home/banner-carousel'

export default async function HomePage() {
  const [venueCategories, vendorCategories, featuredVenues, featuredVendors, banners] = await Promise.all([
    categoryService.list('venue').then((r) => r.data.results).catch(() => []),
    categoryService.list('vendor').then((r) => r.data.results).catch(() => []),
    venueService.getFeatured().then((r) => r.data).catch(() => []),
    vendorService.getFeatured().then((r) => r.data).catch(() => []),
    bannerService.list().then((r) => r.data).catch(() => []),
  ])

  return (
    <>
      <HeroSearch />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <BannerCarousel banners={banners} />
        <CategoryGrid title="Venue Categories" categories={venueCategories} basePath="/in/en/venues" />
        <FeaturedSection title="Featured Venues" viewAllLink="/in/en/venues" items={featuredVenues} type="venue" />
        <CategoryGrid title="Vendor Categories" categories={vendorCategories} basePath="/in/en/vendors" />
        <FeaturedSection title="Featured Vendors" viewAllLink="/in/en/vendors" items={featuredVendors} type="vendor" />
      </div>
    </>
  )
}
