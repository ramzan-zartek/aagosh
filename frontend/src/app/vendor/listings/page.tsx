'use client'

import { useState } from 'react'
import Link from 'next/link'
import useSWR from 'swr'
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
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">My Listings</h1>
        <div className="flex gap-2">
          <Link href="/vendor/listings/new?type=vendor" className="px-4 py-2 bg-[var(--color-primary)] text-white rounded-lg text-sm hover:bg-[var(--color-primary-light)] transition">+ New Service Listing</Link>
          <Link href="/vendor/listings/new?type=venue" className="px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50 transition">+ New Venue Listing</Link>
        </div>
      </div>

      <div className="flex gap-1 mb-4 bg-gray-100 rounded-lg p-1 w-fit">
        <button onClick={() => setTab('services')} className={`px-4 py-1.5 rounded-md text-sm transition ${tab === 'services' ? 'bg-white shadow-sm font-medium' : 'text-gray-600'}`}>
          Service Listings ({services?.count || 0})
        </button>
        <button onClick={() => setTab('venues')} className={`px-4 py-1.5 rounded-md text-sm transition ${tab === 'venues' ? 'bg-white shadow-sm font-medium' : 'text-gray-600'}`}>
          Venue Listings ({venues?.count || 0})
        </button>
      </div>

      {loading ? (
        <p className="text-gray-500 py-8 text-center">Loading...</p>
      ) : !listings?.length ? (
        <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
          <p className="text-gray-500">No listings yet</p>
          <p className="text-sm text-gray-400 mt-1">Create your first listing to get started</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Title</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Category</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">City</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Status</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Views</th>
                <th className="text-right px-4 py-3 font-medium text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {listings.map((listing: VendorListing) => (
                <tr key={listing.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <p className="font-medium">{listing.title}</p>
                    {listing.status === 'rejected' && listing.rejection_reason && (
                      <p className="text-xs text-red-500 mt-0.5">Reason: {listing.rejection_reason}</p>
                    )}
                  </td>
                  <td className="px-4 py-3 text-gray-600">{listing.category_name}</td>
                  <td className="px-4 py-3 text-gray-600">{listing.city_name}</td>
                  <td className="px-4 py-3"><ListingStatusBadge status={listing.status} /></td>
                  <td className="px-4 py-3 text-gray-600">{listing.view_count}</td>
                  <td className="px-4 py-3 text-right">
                    <Link href={`/vendor/listings/${listing.id}/edit?type=${tab === 'venues' ? 'venue' : 'vendor'}`} className="text-[var(--color-primary)] hover:underline text-sm">Edit</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
