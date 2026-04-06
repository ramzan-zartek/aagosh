'use client'

import { use, useState } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import useSWR from 'swr'
import { adminService } from '@/services/api/admin-service'
import type { AdminListing } from '@/types/admin'

export default function AdminEditListingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const searchParams = useSearchParams()
  const router = useRouter()
  const listingType = (searchParams.get('type') as 'venue' | 'vendor') || 'venue'
  const listingId = Number(id)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const { data: listing, isLoading } = useSWR(`admin-listing-${listingType}-${listingId}`, () => {
    if (listingType === 'venue') return adminService.getVenue(listingId).then((r) => r.data)
    return adminService.getVendorListing(listingId).then((r) => r.data)
  })

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState('')
  const [isFeatured, setIsFeatured] = useState(false)

  if (isLoading) return <p className="text-gray-500 py-8">Loading...</p>
  if (!listing) return <p className="text-gray-500 py-8">Not found</p>

  if (!title && listing.title) {
    setTitle(listing.title)
    setDescription(listing.description)
    setStatus(listing.status)
    setIsFeatured(listing.is_featured)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true); setError('')
    try {
      const data: Partial<AdminListing> = { title, description, status: status as AdminListing['status'], is_featured: isFeatured }
      if (listingType === 'venue') await adminService.updateVenue(listingId, data)
      else await adminService.updateVendorListing(listingId, data)
      router.push('/admin-panel/listings')
    } catch { setError('Failed to save') }
    setSaving(false)
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Edit Listing</h1>
      {error && <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg">{error}</div>}
      <form onSubmit={handleSave} className="max-w-2xl space-y-4">
        <div className="bg-white rounded-xl border p-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4} className="w-full px-3 py-2 border rounded-lg text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm">
                <option value="draft">Draft</option><option value="pending">Pending</option><option value="published">Published</option><option value="rejected">Rejected</option>
              </select>
            </div>
            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} className="rounded" />Featured</label>
            </div>
          </div>
        </div>
        <div className="flex gap-3">
          <button type="submit" disabled={saving} className="px-6 py-2.5 bg-gray-900 text-white rounded-lg text-sm disabled:opacity-50">{saving ? 'Saving...' : 'Save'}</button>
          <button type="button" onClick={() => router.back()} className="px-6 py-2.5 border rounded-lg text-sm">Cancel</button>
        </div>
      </form>
    </div>
  )
}
