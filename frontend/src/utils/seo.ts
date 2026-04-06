import type { VenueDetail, VendorDetail } from '@/types'

export function generateListingJsonLd(listing: VenueDetail | VendorDetail, type: 'venue' | 'vendor') {
  return {
    '@context': 'https://schema.org',
    '@type': type === 'venue' ? 'EventVenue' : 'LocalBusiness',
    name: listing.title,
    description: listing.description,
    address: { '@type': 'PostalAddress', addressLocality: listing.city_name },
    ...(listing.images.length > 0 && { image: listing.images.map((img) => img.image) }),
    ...(parseFloat(listing.rating) > 0 && {
      aggregateRating: { '@type': 'AggregateRating', ratingValue: listing.rating, bestRating: '5' },
    }),
  }
}
