'use client'

import { useState } from 'react'
import Link from 'next/link'
import useSWR, { mutate } from 'swr'
import { adminService } from '@/services/api/admin-service'
import { DataTable } from '@/components/admin/data-table'
import { ConfirmModal } from '@/components/admin/confirm-modal'
import { RejectModal } from '@/components/admin/reject-modal'
import type { AdminListing } from '@/types/admin'

const STATUS_CLASSES: Record<string, string> = {
  draft: 'badge-draft',
  pending: 'badge-pending',
  published: 'badge-published',
  rejected: 'badge-rejected',
}

export default function AdminListingsPage() {
  const [tab, setTab] = useState<'venues' | 'vendors'>('venues')
  const [statusFilter, setStatusFilter] = useState('')
  const [search, setSearch] = useState('')
  const [approveTarget, setApproveTarget] = useState<AdminListing | null>(null)
  const [rejectTarget, setRejectTarget] = useState<AdminListing | null>(null)
  const [loading, setLoading] = useState(false)

  const swrKey = ['admin-listings', tab, statusFilter, search]
  const fetcher = tab === 'venues' ? adminService.listVenues : adminService.listVendorListings
  const { data, isLoading } = useSWR(swrKey, () => fetcher({ status: statusFilter || undefined, search: search || undefined }).then((r) => r.data))

  const handleApprove = async () => {
    if (!approveTarget) return
    setLoading(true)
    try {
      if (tab === 'venues') await adminService.approveVenue(approveTarget.id)
      else await adminService.approveVendorListing(approveTarget.id)
      mutate(swrKey)
    } catch {}
    setLoading(false); setApproveTarget(null)
  }

  const handleReject = async (reason: string) => {
    if (!rejectTarget) return
    setLoading(true)
    try {
      if (tab === 'venues') await adminService.rejectVenue(rejectTarget.id, reason)
      else await adminService.rejectVendorListing(rejectTarget.id, reason)
      mutate(swrKey)
    } catch {}
    setLoading(false); setRejectTarget(null)
  }

  const columns = [
    { key: 'title', label: 'Title', render: (l: AdminListing) => (
      <div>
        <p className="font-medium text-[var(--color-on-surface)]">{l.title}</p>
        {l.rejection_reason && (
          <p className="text-xs mt-0.5" style={{ color: 'var(--color-error)' }}>{l.rejection_reason}</p>
        )}
      </div>
    )},
    { key: 'status', label: 'Status', render: (l: AdminListing) => (
      <span className={`px-2.5 py-1 rounded-sm text-xs font-medium uppercase tracking-wide ${STATUS_CLASSES[l.status] || 'badge-draft'}`}>
        {l.status}
      </span>
    )},
    { key: 'view_count', label: 'Views', render: (l: AdminListing) => (
      <span style={{ color: 'var(--color-on-surface-variant)' }}>{l.view_count}</span>
    )},
    { key: 'created_at', label: 'Created', render: (l: AdminListing) => new Date(l.created_at).toLocaleDateString('en-IN') },
    { key: 'actions', label: 'Actions', render: (l: AdminListing) => (
      <div className="flex gap-3" onClick={(e) => e.stopPropagation()}>
        <Link
          href={`/admin-panel/listings/${l.id}/edit?type=${tab === 'venues' ? 'venue' : 'vendor'}`}
          className="text-xs font-medium uppercase tracking-wide transition-colors"
          style={{ color: 'var(--color-primary)' }}
        >
          Edit
        </Link>
        {l.status === 'pending' && (
          <>
            <button
              onClick={() => setApproveTarget(l)}
              className="text-xs font-medium uppercase tracking-wide"
              style={{ color: '#2e7d32' }}
            >
              Approve
            </button>
            <button
              onClick={() => setRejectTarget(l)}
              className="text-xs font-medium uppercase tracking-wide"
              style={{ color: '#c62828' }}
            >
              Reject
            </button>
          </>
        )}
      </div>
    )},
  ]

  return (
    <div className="p-8 space-y-8 max-w-7xl">
      {/* Page Header */}
      <div>
        <p className="text-[10px] uppercase tracking-[0.25em] mb-2" style={{ color: 'var(--color-primary)' }}>
          Content Management
        </p>
        <h1 className="font-headline text-4xl text-[var(--color-on-surface)]">
          Listings
        </h1>
        <p className="text-sm mt-1" style={{ color: 'var(--color-on-surface-variant)' }}>
          Manage venue and vendor listings across the platform.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-0 rounded-sm overflow-hidden w-fit"
        style={{ border: '1.5px solid var(--color-outline-variant)' }}>
        <button
          onClick={() => setTab('venues')}
          className="px-6 py-2.5 text-xs uppercase tracking-widest font-medium transition-all"
          style={tab === 'venues' ? {
            background: 'var(--color-primary)',
            color: 'white',
          } : {
            background: 'white',
            color: 'var(--color-on-surface-variant)',
          }}
        >
          <span className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[16px]">location_city</span>
            Venues
          </span>
        </button>
        <button
          onClick={() => setTab('vendors')}
          className="px-6 py-2.5 text-xs uppercase tracking-widest font-medium transition-all"
          style={tab === 'vendors' ? {
            background: 'var(--color-primary)',
            color: 'white',
          } : {
            background: 'white',
            color: 'var(--color-on-surface-variant)',
            borderLeft: '1.5px solid var(--color-outline-variant)',
          }}
        >
          <span className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[16px]">storefront</span>
            Vendor Listings
          </span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4">
        <div className="relative">
          <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-[18px]"
            style={{ color: 'var(--color-outline)' }}>
            search
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search listings..."
            className="pl-12 pr-4 py-3 rounded-sm text-sm w-72 focus:outline-none"
            style={{
              background: 'white',
              border: '1.5px solid var(--color-outline-variant)',
              color: 'var(--color-on-surface)',
            }}
            onFocus={(e) => (e.target.style.borderColor = 'var(--color-primary)')}
            onBlur={(e) => (e.target.style.borderColor = 'var(--color-outline-variant)')}
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-3 rounded-sm text-sm focus:outline-none"
          style={{
            background: 'white',
            border: '1.5px solid var(--color-outline-variant)',
            color: 'var(--color-on-surface)',
          }}
          onFocus={(e) => (e.target.style.borderColor = 'var(--color-primary)')}
          onBlur={(e) => (e.target.style.borderColor = 'var(--color-outline-variant)')}
        >
          <option value="">All Status</option>
          <option value="pending">Pending Review</option>
          <option value="published">Published</option>
          <option value="rejected">Rejected</option>
          <option value="draft">Draft</option>
        </select>
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={data?.results || []}
        totalCount={data?.count || 0}
        loading={isLoading}
      />

      <ConfirmModal
        isOpen={!!approveTarget}
        title="Approve Listing"
        message={`Approve "${approveTarget?.title}"? This will make it publicly visible.`}
        confirmLabel="Approve"
        onConfirm={handleApprove}
        onCancel={() => setApproveTarget(null)}
        loading={loading}
      />
      <RejectModal
        isOpen={!!rejectTarget}
        title={`Reject "${rejectTarget?.title}"`}
        onReject={handleReject}
        onCancel={() => setRejectTarget(null)}
        loading={loading}
      />
    </div>
  )
}
