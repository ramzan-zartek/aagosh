'use client'

import { useState } from 'react'
import Link from 'next/link'
import useSWR, { mutate } from 'swr'
import { adminService } from '@/services/api/admin-service'
import { DataTable } from '@/components/admin/data-table'
import { ConfirmModal } from '@/components/admin/confirm-modal'
import { RejectModal } from '@/components/admin/reject-modal'
import type { AdminListing } from '@/types/admin'

const STATUS_STYLES: Record<string, string> = { draft: 'bg-gray-100 text-gray-700', pending: 'bg-yellow-50 text-yellow-700', published: 'bg-green-50 text-green-700', rejected: 'bg-red-50 text-red-700' }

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
      <div><p className="font-medium">{l.title}</p>{l.rejection_reason && <p className="text-xs text-red-500 mt-0.5">{l.rejection_reason}</p>}</div>
    )},
    { key: 'status', label: 'Status', render: (l: AdminListing) => (
      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_STYLES[l.status]}`}>{l.status.charAt(0).toUpperCase() + l.status.slice(1)}</span>
    )},
    { key: 'view_count', label: 'Views' },
    { key: 'created_at', label: 'Created', render: (l: AdminListing) => new Date(l.created_at).toLocaleDateString('en-IN') },
    { key: 'actions', label: 'Actions', render: (l: AdminListing) => (
      <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
        <Link href={`/admin-panel/listings/${l.id}/edit?type=${tab === 'venues' ? 'venue' : 'vendor'}`} className="text-blue-600 hover:underline text-xs">Edit</Link>
        {l.status === 'pending' && (
          <><button onClick={() => setApproveTarget(l)} className="text-green-600 hover:underline text-xs">Approve</button>
          <button onClick={() => setRejectTarget(l)} className="text-red-600 hover:underline text-xs">Reject</button></>
        )}
      </div>
    )},
  ]

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Listings</h1>
      <div className="flex gap-1 mb-4 bg-gray-100 rounded-lg p-1 w-fit">
        <button onClick={() => setTab('venues')} className={`px-4 py-1.5 rounded-md text-sm transition ${tab === 'venues' ? 'bg-white shadow-sm font-medium' : 'text-gray-600'}`}>Venues</button>
        <button onClick={() => setTab('vendors')} className={`px-4 py-1.5 rounded-md text-sm transition ${tab === 'vendors' ? 'bg-white shadow-sm font-medium' : 'text-gray-600'}`}>Vendors</button>
      </div>
      <div className="flex gap-3 mb-4">
        <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search..." className="px-4 py-2 border rounded-lg text-sm w-64" />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-3 py-2 border rounded-lg text-sm">
          <option value="">All Status</option><option value="pending">Pending</option><option value="published">Published</option><option value="rejected">Rejected</option>
        </select>
      </div>
      <DataTable columns={columns} data={data?.results || []} totalCount={data?.count || 0} loading={isLoading} />
      <ConfirmModal isOpen={!!approveTarget} title="Approve Listing" message={`Approve "${approveTarget?.title}"?`} confirmLabel="Approve" onConfirm={handleApprove} onCancel={() => setApproveTarget(null)} loading={loading} />
      <RejectModal isOpen={!!rejectTarget} title={`Reject "${rejectTarget?.title}"`} onReject={handleReject} onCancel={() => setRejectTarget(null)} loading={loading} />
    </div>
  )
}
