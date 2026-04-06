'use client'

import { useState } from 'react'
import Link from 'next/link'
import useSWR from 'swr'
import { getImageUrl } from '@/utils/image'
import { vendorPortalService } from '@/services/api/vendor-portal-service'
import { ListingStatusBadge } from '@/components/vendor/listing-status-badge'
import type { VendorListing } from '@/types/vendor-portal'

export default function VendorListingsPage() {
  const [tab, setTab] = useState<'venues' | 'services'>('services')

  const { data: venues, isLoading: venuesLoading } = useSWR('vendor-venues-list', () =>
    vendorPortalService.listVenues().then((r) => r.data)
  )
  const { data: services, isLoading: servicesLoading } = useSWR('vendor-services-list', () =>
    vendorPortalService.listVendorListings().then((r) => r.data)
  )

  const listings = tab === 'venues' ? venues?.results : services?.results
  const loading = tab === 'venues' ? venuesLoading : servicesLoading

  return (
    <div className="p-6 lg:p-12 max-w-7xl mx-auto w-full">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div>
          <h1 className="font-headline text-4xl md:text-5xl text-[var(--color-on-surface)] mb-2 tracking-tight">
            Your Portfolio
          </h1>
          <p className="text-[var(--color-on-surface-variant)] max-w-md">
            Curate and manage your exclusive offerings for the Aagosh marketplace.
          </p>
        </div>
        <div className="flex flex-wrap gap-4">
          <Link
            href="/vendor/listings/new?type=vendor"
            className="btn-ghost px-6 py-3 rounded-sm text-xs uppercase tracking-widest flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-sm">add</span>
            +ADD NEW SERVICE
          </Link>
          <Link
            href="/vendor/listings/new?type=venue"
            className="btn-gold px-6 py-3 rounded-sm text-xs uppercase tracking-widest flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-sm">add</span>
            +ADD NEW VENUE
          </Link>
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="mb-8 flex items-center gap-8 border-b border-[var(--color-outline-variant)]/20">
        <button
          onClick={() => setTab('services')}
          className={`pb-4 font-headline text-lg border-b-2 -mb-px transition-all ${
            tab === 'services'
              ? 'border-[var(--color-primary)] text-[var(--color-primary)]'
              : 'border-transparent text-[var(--color-on-surface-variant)] hover:text-[var(--color-on-surface)]'
          }`}
        >
          Service Listings
          {services?.count != null && (
            <span className="ml-2 text-sm font-body">({services.count})</span>
          )}
        </button>
        <button
          onClick={() => setTab('venues')}
          className={`pb-4 font-headline text-lg border-b-2 -mb-px transition-all ${
            tab === 'venues'
              ? 'border-[var(--color-primary)] text-[var(--color-primary)]'
              : 'border-transparent text-[var(--color-on-surface-variant)] hover:text-[var(--color-on-surface)]'
          }`}
        >
          Venue Listings
          {venues?.count != null && (
            <span className="ml-2 text-sm font-body">({venues.count})</span>
          )}
        </button>
      </div>

      {/* Table */}
      {loading ? (
        <div className="py-20 text-center">
          <span className="material-symbols-outlined text-4xl text-stone-300 block mb-3 animate-pulse">hourglass_empty</span>
          <p className="text-[var(--color-on-surface-variant)] text-sm">Loading listings...</p>
        </div>
      ) : !listings?.length ? (
        <div className="text-center py-16 bg-white rounded-md border border-[var(--color-outline-variant)]/30">
          <span className="material-symbols-outlined text-5xl text-stone-300 block mb-4">list_alt</span>
          <p className="font-headline text-xl text-[var(--color-on-surface)] mb-1">No listings yet</p>
          <p className="text-sm text-[var(--color-on-surface-variant)]">Create your first listing to get started</p>
        </div>
      ) : (
        <div className="bg-white rounded-md shadow-[var(--shadow-card)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[var(--color-surface-container-low)]">
                  <th className="px-6 py-5 text-[10px] uppercase tracking-[0.2em] text-[var(--color-on-surface-variant)] font-medium">Listing Title</th>
                  <th className="px-6 py-5 text-[10px] uppercase tracking-[0.2em] text-[var(--color-on-surface-variant)] font-medium">Category</th>
                  <th className="px-6 py-5 text-[10px] uppercase tracking-[0.2em] text-[var(--color-on-surface-variant)] font-medium">City</th>
                  <th className="px-6 py-5 text-[10px] uppercase tracking-[0.2em] text-[var(--color-on-surface-variant)] font-medium">Status</th>
                  <th className="px-6 py-5 text-[10px] uppercase tracking-[0.2em] text-[var(--color-on-surface-variant)] font-medium text-center">Views</th>
                  <th className="px-6 py-5 text-[10px] uppercase tracking-[0.2em] text-[var(--color-on-surface-variant)] font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {listings.map((listing: VendorListing) => (
                  <tr key={listing.id} className="hover:bg-[var(--color-surface-container-low)]/30 transition-colors">
                    <td className="px-6 py-6">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl overflow-hidden flex-shrink-0 bg-stone-100 flex items-center justify-center">
                          {listing.images?.[0]?.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={getImageUrl(listing.images[0].image)}
                              alt={listing.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span className="material-symbols-outlined text-stone-300">image</span>
                          )}
                        </div>
                        <div>
                          <p className="font-headline text-[var(--color-on-surface)] text-base italic">{listing.title}</p>
                          <p className="text-xs text-stone-400 tracking-wider">
                            ID: #{tab === 'venues' ? 'VEN' : 'SRV'}-{listing.id}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-6 text-sm text-[var(--color-on-surface-variant)]">{listing.category_name}</td>
                    <td className="px-6 py-6 text-sm text-[var(--color-on-surface-variant)]">{listing.city_name}</td>
                    <td className="px-6 py-6">
                      <div className="flex flex-col gap-1">
                        <ListingStatusBadge status={listing.status} />
                        {listing.status === 'rejected' && listing.rejection_reason && (
                          <span className="text-[10px] text-[var(--color-error)] font-bold tracking-tight">
                            {listing.rejection_reason}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-6 text-center text-sm text-[var(--color-on-surface)]">
                      {listing.view_count ?? '--'}
                    </td>
                    <td className="px-6 py-6 text-right">
                      <Link
                        href={`/vendor/listings/${listing.id}/edit?type=${tab === 'venues' ? 'venue' : 'vendor'}`}
                        className="text-[var(--color-primary)] hover:text-[var(--color-primary-container)] text-xs uppercase tracking-widest font-bold underline underline-offset-4"
                      >
                        Edit
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {/* Table Footer */}
          <div className="px-6 py-4 bg-[var(--color-surface-container-low)] flex justify-between items-center">
            <p className="text-xs text-[var(--color-on-surface-variant)] tracking-wider uppercase font-medium">
              Showing {listings.length} of {tab === 'venues' ? venues?.count : services?.count} listings
            </p>
          </div>
        </div>
      )}

      {/* Editorial Recommendation Section */}
      <section className="mt-20 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
        <div className="md:col-span-5 relative order-2 md:order-1">
          <div className="w-full aspect-[4/5] rounded-xl overflow-hidden shadow-2xl bg-stone-200 flex items-center justify-center">
            <span className="material-symbols-outlined text-7xl text-stone-300">event</span>
          </div>
          <div className="absolute -bottom-6 -right-6 bg-[var(--color-surface-container-high)] p-8 max-w-[280px] shadow-xl rounded-sm">
            <h4 className="font-headline text-xl text-[var(--color-primary)] mb-2 italic">Opulence in Motion</h4>
            <p className="text-sm text-[var(--color-on-surface-variant)] leading-relaxed">
              Your listings have received impressions this month. Consider updating your photos to maintain high engagement.
            </p>
          </div>
        </div>
        <div className="md:col-span-7 pl-0 md:pl-12 order-1 md:order-2">
          <span className="text-xs uppercase tracking-[0.3em] text-[var(--color-primary)] mb-4 block font-medium">
            Editorial Recommendation
          </span>
          <h2 className="font-headline text-3xl md:text-5xl text-[var(--color-on-surface)] mb-6 leading-tight">
            Elevate Your Visual Storytelling
          </h2>
          <p className="text-[var(--color-on-surface-variant)] text-lg mb-8 max-w-lg">
            In the luxury market, your imagery is your identity. Vendors with high-resolution, warm-toned editorial shots see 45% higher lead conversion.
          </p>
          <button className="px-8 py-4 bg-[var(--color-on-surface)] text-white text-xs uppercase tracking-widest rounded-sm hover:opacity-90 transition-all font-medium">
            Review Photo Guidelines
          </button>
        </div>
      </section>
    </div>
  )
}
