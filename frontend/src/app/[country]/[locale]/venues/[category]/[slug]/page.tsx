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
    return { title: `${venue.title} | Aagosh`, description: venue.description?.slice(0, 160) || `${venue.title} — ${venue.city_name}` }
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

      <main className="pb-32">
        {/* Hero Gallery */}
        <section className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          <ImageGallery images={venue.images} alt={venue.title} />
        </section>

        {/* Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 md:mt-16 grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-16">
          {/* Main Content */}
          <div className="md:col-span-2 space-y-12 md:space-y-16">
            {/* Title & Location */}
            <section>
              <div className="flex items-center gap-2 mb-4">
                <span className="material-symbols-outlined text-[var(--color-primary)]" style={{ fontVariationSettings: "'FILL' 1" }}>location_on</span>
                <span className="text-xs uppercase tracking-widest text-[var(--color-on-surface-variant)]">
                  {venue.address || venue.city_name}
                </span>
              </div>
              <h1 className="font-headline italic text-3xl md:text-4xl lg:text-5xl text-[var(--color-on-surface)] mb-4">
                {venue.title}
              </h1>

              {venue.description && (
                <p className="text-base md:text-lg text-[var(--color-on-surface-variant)] leading-relaxed max-w-2xl">
                  {venue.description}
                </p>
              )}

              {/* Quick Stats */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-6 md:gap-8 mt-10 md:mt-12 bg-[var(--color-surface-container-low)] p-6 md:p-8 rounded-xl">
                {venue.capacity && (
                  <div className="text-center">
                    <span className="material-symbols-outlined text-[var(--color-primary)] mb-2">groups</span>
                    <p className="text-xs uppercase tracking-widest text-[var(--color-on-surface-variant)] block">Capacity</p>
                    <p className="font-headline text-lg md:text-xl text-[var(--color-on-surface)]">{venue.capacity.toLocaleString()}</p>
                  </div>
                )}
                {venue.rooms_available && (
                  <div className="text-center">
                    <span className="material-symbols-outlined text-[var(--color-primary)] mb-2">meeting_room</span>
                    <p className="text-xs uppercase tracking-widest text-[var(--color-on-surface-variant)] block">Rooms</p>
                    <p className="font-headline text-lg md:text-xl text-[var(--color-on-surface)]">{venue.rooms_available} Luxury Suites</p>
                  </div>
                )}
                <div className="text-center">
                  <span className="material-symbols-outlined text-[var(--color-primary)] mb-2">restaurant</span>
                  <p className="text-xs uppercase tracking-widest text-[var(--color-on-surface-variant)] block">Plates</p>
                  <p className="font-headline text-lg md:text-xl text-[var(--color-on-surface)]">Veg / Non-Veg</p>
                </div>
              </div>
            </section>

            {/* Investment & Pricing */}
            {venue.budget_min && (
              <section className="bg-white p-8 md:p-10 rounded-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-[var(--color-primary)]/5 rounded-full -mr-16 -mt-16" />
                <h3 className="font-headline italic text-2xl md:text-3xl text-amber-900 mb-8">Investment &amp; Catering</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
                  <div className="border-b-2 border-[var(--color-outline-variant)]/15 pb-4">
                    <span className="text-xs uppercase tracking-widest text-[var(--color-on-surface-variant)]">Starting From</span>
                    <div className="flex justify-between items-end mt-2">
                      <span className="font-headline text-2xl md:text-3xl text-[var(--color-primary)]">
                        ₹{Number(venue.budget_min).toLocaleString('en-IN')}
                      </span>
                      <span className="text-xs text-[var(--color-on-surface-variant)] pb-1">per event</span>
                    </div>
                  </div>
                  {venue.budget_max && (
                    <div className="border-b-2 border-[var(--color-outline-variant)]/15 pb-4">
                      <span className="text-xs uppercase tracking-widest text-[var(--color-on-surface-variant)]">Premium Package</span>
                      <div className="flex justify-between items-end mt-2">
                        <span className="font-headline text-2xl md:text-3xl text-[var(--color-primary)]">
                          ₹{Number(venue.budget_max).toLocaleString('en-IN')}
                        </span>
                        <span className="text-xs text-[var(--color-on-surface-variant)] pb-1">per event</span>
                      </div>
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* Amenities */}
            {venue.amenities.length > 0 && (
              <section>
                <h3 className="font-headline italic text-xl md:text-2xl text-[var(--color-on-surface)] mb-6 md:mb-8">Amenities &amp; Features</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                  {venue.amenities.map((a, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <span className="material-symbols-outlined text-[var(--color-primary)]">check_circle</span>
                      <span className="text-sm font-medium text-[var(--color-on-surface)]">{a}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Rating */}
            {parseFloat(venue.rating) > 0 && (
              <section className="pt-8 md:pt-10 border-t border-[var(--color-outline-variant)]/15">
                <div className="flex justify-between items-center mb-6 md:mb-8">
                  <h3 className="font-headline italic text-xl md:text-2xl text-[var(--color-on-surface)]">Guest Stories</h3>
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-amber-500" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                    <span className="font-bold text-[var(--color-on-surface)]">{venue.rating}</span>
                    <span className="text-sm text-[var(--color-on-surface-variant)]">({venue.view_count} views)</span>
                  </div>
                </div>
              </section>
            )}
          </div>

          {/* Sidebar */}
          <aside className="space-y-8">
            <VenueDetailClient venue={venue} category={category} related={related} />
          </aside>
        </div>
      </main>

      {/* Sticky Lead Footer */}
      <div className="fixed bottom-0 w-full z-50 bg-[var(--color-surface)]/90 backdrop-blur-xl py-3 md:py-4 px-4 sm:px-6 lg:px-8 border-t border-[var(--color-outline-variant)]/10 shadow-[0_-10px_40px_rgba(0,0,0,0.05)]">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4 md:gap-6">
          {venue.budget_min && (
            <div className="hidden md:block">
              <span className="text-xs uppercase tracking-widest text-[var(--color-on-surface-variant)] block mb-1">Estimated Base Rate</span>
              <span className="font-headline text-xl md:text-2xl text-amber-900">
                ₹{Number(venue.budget_min).toLocaleString('en-IN')}
                <span className="text-sm font-body font-normal text-[var(--color-on-surface-variant)]"> / event</span>
              </span>
            </div>
          )}
          <div className="flex items-center gap-3 md:gap-4 w-full md:w-auto">
            <button className="btn-ghost flex-1 md:flex-none flex items-center justify-center gap-2 px-4 md:px-6 py-3 rounded-sm text-xs uppercase tracking-widest">
              <span className="material-symbols-outlined text-sm">call</span>
              Call
            </button>
            <button className="flex-1 md:flex-none flex items-center justify-center gap-2 border border-[#25D366]/30 text-[#075E54] px-4 md:px-6 py-3 rounded-sm text-xs uppercase tracking-widest hover:bg-[#25D366]/5 transition-colors">
              <span className="material-symbols-outlined text-sm">chat</span>
              WhatsApp
            </button>
            <button className="btn-gold flex-[2] md:flex-none px-6 md:px-10 py-3 rounded-sm text-xs tracking-widest shadow-lg shadow-[var(--color-primary)]/20">
              Get Lowest Rate
            </button>
          </div>
        </div>
      </div>
    </>
  )
}
