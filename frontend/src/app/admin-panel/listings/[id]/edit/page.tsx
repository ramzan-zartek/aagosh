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

  if (isLoading) return (
    <div className="p-8 flex items-center gap-3" style={{ color: 'var(--color-on-surface-variant)' }}>
      <span className="material-symbols-outlined animate-spin text-[20px]">progress_activity</span>
      <span className="text-sm">Loading listing...</span>
    </div>
  )
  if (!listing) return (
    <div className="p-8 text-sm" style={{ color: 'var(--color-on-surface-variant)' }}>
      Listing not found.
    </div>
  )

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
    } catch { setError('Failed to save changes. Please try again.') }
    setSaving(false)
  }

  const inputStyle = {
    background: 'var(--color-surface-container-low)',
    border: '1.5px solid var(--color-outline-variant)',
    color: 'var(--color-on-surface)',
  }

  return (
    <div className="p-8 max-w-3xl">
      {/* Page Header */}
      <div className="mb-8">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-xs uppercase tracking-widest mb-4 transition-colors"
          style={{ color: 'var(--color-on-surface-variant)' }}
          onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--color-primary)')}
          onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--color-on-surface-variant)')}
        >
          <span className="material-symbols-outlined text-[16px]">arrow_back</span>
          Back to Listings
        </button>
        <p className="text-[10px] uppercase tracking-[0.25em] mb-2" style={{ color: 'var(--color-primary)' }}>
          {listingType === 'venue' ? 'Venue' : 'Vendor Listing'} — ID #{listingId}
        </p>
        <h1 className="font-headline text-4xl text-[var(--color-on-surface)]">
          Edit Listing
        </h1>
      </div>

      {error && (
        <div className="mb-6 px-4 py-3 rounded-sm text-sm"
          style={{ background: '#ffebee', color: '#c62828', border: '1px solid #ffcdd2' }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Main Fields */}
        <div className="p-8 rounded-sm space-y-6"
          style={{ background: 'white', border: '1px solid var(--color-outline-variant)', boxShadow: 'var(--shadow-card)' }}>
          <div>
            <label className="block text-[11px] uppercase tracking-widest mb-2"
              style={{ color: 'var(--color-on-surface-variant)' }}>
              Listing Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-3 rounded-sm text-sm focus:outline-none input-editorial"
              style={inputStyle}
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-widest mb-2"
              style={{ color: 'var(--color-on-surface-variant)' }}>
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={5}
              className="w-full px-4 py-3 rounded-sm text-sm focus:outline-none input-editorial resize-none"
              style={inputStyle}
            />
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="block text-[11px] uppercase tracking-widest mb-2"
                style={{ color: 'var(--color-on-surface-variant)' }}>
                Publication Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-4 py-3 rounded-sm text-sm focus:outline-none input-editorial"
                style={inputStyle}
              >
                <option value="draft">Draft</option>
                <option value="pending">Pending Review</option>
                <option value="published">Published</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
            <div className="flex items-end pb-1">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="w-4 h-4 rounded"
                  style={{ accentColor: 'var(--color-primary)' }}
                />
                <div>
                  <span className="text-sm font-medium text-[var(--color-on-surface)]">Featured Listing</span>
                  <p className="text-[11px]" style={{ color: 'var(--color-on-surface-variant)' }}>
                    Highlighted in editorial collections
                  </p>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-4">
          <button
            type="submit"
            disabled={saving}
            className="btn-gold px-8 py-3 rounded-sm text-xs tracking-widest uppercase disabled:opacity-50"
          >
            {saving ? 'Saving Changes...' : 'Save Changes'}
          </button>
          <button
            type="button"
            onClick={() => router.back()}
            className="btn-ghost px-8 py-3 rounded-sm text-xs tracking-widest uppercase"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}
