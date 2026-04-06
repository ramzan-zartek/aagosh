import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { venueService } from '@/services/api/venue-service'
import { generateListingJsonLd } from '@/utils/seo'
import { ImageGallery } from '@/components/shared/ui/image-gallery'
import { VenueDetailClient } from './client'
import type { VenueListItem } from '@/types'

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  try {
    const { data: venue } = await venueService.getBySlug(slug)
    return { title: `${venue.title} | EZvenues`, description: venue.description?.slice(0, 160) || `${venue.title} — ${venue.city_name}` }
  } catch { return { title: 'Venue Not Found' } }
}

export default async function VenueDetailPage({ params }: { params: Promise<{ category: string; slug: string }> }) {
  const { category, slug } = await params

  let venue
  try { const res = await venueService.getBySlug(slug); venue = res.data }
  catch { notFound() }

  let related: VenueListItem[] = []
  try {
    const res = await venueService.list({ category, page: 1 })
    related = res.data.results.filter((v) => v.slug !== slug).slice(0, 6)
  } catch {}

  const jsonLd = generateListingJsonLd(venue, 'venue')

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <ImageGallery images={venue.images} alt={venue.title} />
            <h1 className="text-2xl font-bold mt-6">{venue.title}</h1>
            <p className="text-gray-500 mt-1">{venue.city_name} | {venue.category_name}</p>
            <div className="flex flex-wrap gap-4 mt-4 text-sm text-gray-600">
              {venue.capacity && <span>👥 Up to {venue.capacity} guests</span>}
              {venue.rooms_available && <span>🛏️ {venue.rooms_available} rooms</span>}
              {venue.budget_min && <span>💰 ₹{Number(venue.budget_min).toLocaleString('en-IN')}{venue.budget_max && ` - ₹${Number(venue.budget_max).toLocaleString('en-IN')}`}</span>}
              {parseFloat(venue.rating) > 0 && <span className="text-yellow-600">★ {venue.rating}</span>}
            </div>
            {venue.description && (
              <div className="mt-6">
                <h2 className="text-lg font-semibold mb-2">About</h2>
                <p className="text-gray-700 whitespace-pre-line">{venue.description}</p>
              </div>
            )}
            {venue.amenities.length > 0 && (
              <div className="mt-6">
                <h2 className="text-lg font-semibold mb-2">Amenities</h2>
                <div className="flex flex-wrap gap-2">
                  {venue.amenities.map((a, i) => <span key={i} className="px-3 py-1 bg-gray-100 rounded-full text-sm">{a}</span>)}
                </div>
              </div>
            )}
          </div>
          <div>
            <VenueDetailClient venue={venue} category={category} related={related} />
          </div>
        </div>
      </div>
    </>
  )
}
