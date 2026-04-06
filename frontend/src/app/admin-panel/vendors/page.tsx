'use client'

import { useState } from 'react'
import useSWR, { mutate } from 'swr'
import { adminService } from '@/services/api/admin-service'
import { DataTable } from '@/components/admin/data-table'
import { ConfirmModal } from '@/components/admin/confirm-modal'
import type { AdminVendorAccount } from '@/types/admin'

export default function AdminVendorsPage() {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<string>('')
  const [actionTarget, setActionTarget] = useState<AdminVendorAccount | null>(null)
  const [actionType, setActionType] = useState<'approve' | 'reject' | null>(null)
  const [loading, setLoading] = useState(false)

  const params = { search: search || undefined, is_approved: filter === 'approved' ? true : filter === 'pending' ? false : undefined }
  const swrKey = ['admin-vendors', search, filter]
  const { data, isLoading } = useSWR(swrKey, () => adminService.listVendorAccounts(params).then((r) => r.data))

  const handleAction = async () => {
    if (!actionTarget || !actionType) return
    setLoading(true)
    try {
      if (actionType === 'approve') await adminService.approveVendor(actionTarget.id)
      else await adminService.rejectVendor(actionTarget.id)
      mutate(swrKey)
    } catch {}
    setLoading(false)
    setActionTarget(null)
    setActionType(null)
  }

  const columns = [
    { key: 'name', label: 'Name', render: (v: AdminVendorAccount) => v.name || '—' },
    { key: 'email', label: 'Email', render: (v: AdminVendorAccount) => v.email || '—' },
    { key: 'phone', label: 'Phone', render: (v: AdminVendorAccount) => v.phone || '—' },
    { key: 'is_approved', label: 'Status', render: (v: AdminVendorAccount) => (
      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${v.is_approved ? 'bg-green-50 text-green-700' : 'bg-yellow-50 text-yellow-700'}`}>
        {v.is_approved ? 'Approved' : 'Pending'}
      </span>
    )},
    { key: 'created_at', label: 'Registered', render: (v: AdminVendorAccount) => new Date(v.created_at).toLocaleDateString('en-IN') },
    { key: 'actions', label: 'Actions', render: (v: AdminVendorAccount) => (
      <div className="flex gap-2">
        {!v.is_approved && <button onClick={(e) => { e.stopPropagation(); setActionTarget(v); setActionType('approve') }} className="text-green-600 hover:underline text-xs">Approve</button>}
        {v.is_approved && <button onClick={(e) => { e.stopPropagation(); setActionTarget(v); setActionType('reject') }} className="text-red-600 hover:underline text-xs">Reject</button>}
      </div>
    )},
  ]

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Vendor Accounts</h1>
      <div className="flex gap-3 mb-4">
        <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search vendors..." className="px-4 py-2 border rounded-lg text-sm w-64" />
        <select value={filter} onChange={(e) => setFilter(e.target.value)} className="px-3 py-2 border rounded-lg text-sm">
          <option value="">All</option><option value="pending">Pending</option><option value="approved">Approved</option>
        </select>
      </div>
      <DataTable columns={columns} data={data?.results || []} totalCount={data?.count || 0} loading={isLoading} />
      <ConfirmModal isOpen={!!actionTarget && !!actionType} title={actionType === 'approve' ? 'Approve Vendor' : 'Reject Vendor'}
        message={`Are you sure you want to ${actionType} ${actionTarget?.name || 'this vendor'}?`}
        confirmLabel={actionType === 'approve' ? 'Approve' : 'Reject'} variant={actionType === 'reject' ? 'danger' : 'primary'}
        onConfirm={handleAction} onCancel={() => { setActionTarget(null); setActionType(null) }} loading={loading} />
    </div>
  )
}
