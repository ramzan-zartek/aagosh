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
    { key: 'name', label: 'Name', render: (v: AdminVendorAccount) => (
      <span className="font-medium text-[var(--color-on-surface)]">{v.name || '—'}</span>
    )},
    { key: 'email', label: 'Email', render: (v: AdminVendorAccount) => (
      <span style={{ color: 'var(--color-on-surface-variant)' }}>{v.email || '—'}</span>
    )},
    { key: 'phone', label: 'Phone', render: (v: AdminVendorAccount) => (
      <span style={{ color: 'var(--color-on-surface-variant)' }}>{v.phone || '—'}</span>
    )},
    { key: 'is_approved', label: 'Status', render: (v: AdminVendorAccount) => (
      <span className={`px-2.5 py-1 rounded-sm text-xs font-medium uppercase tracking-wide ${
        v.is_approved ? 'badge-published' : 'badge-pending'
      }`}>
        {v.is_approved ? 'Approved' : 'Pending'}
      </span>
    )},
    { key: 'created_at', label: 'Registered', render: (v: AdminVendorAccount) => new Date(v.created_at).toLocaleDateString('en-IN') },
    { key: 'actions', label: 'Actions', render: (v: AdminVendorAccount) => (
      <div className="flex gap-3">
        {!v.is_approved && (
          <button
            onClick={(e) => { e.stopPropagation(); setActionTarget(v); setActionType('approve') }}
            className="text-xs font-medium uppercase tracking-wide transition-colors"
            style={{ color: '#2e7d32' }}
            onMouseEnter={(e) => (e.currentTarget.style.textDecoration = 'underline')}
            onMouseLeave={(e) => (e.currentTarget.style.textDecoration = 'none')}
          >
            Approve
          </button>
        )}
        {v.is_approved && (
          <button
            onClick={(e) => { e.stopPropagation(); setActionTarget(v); setActionType('reject') }}
            className="text-xs font-medium uppercase tracking-wide transition-colors"
            style={{ color: '#c62828' }}
            onMouseEnter={(e) => (e.currentTarget.style.textDecoration = 'underline')}
            onMouseLeave={(e) => (e.currentTarget.style.textDecoration = 'none')}
          >
            Revoke
          </button>
        )}
      </div>
    )},
  ]

  return (
    <div className="p-8 space-y-8 max-w-7xl">
      {/* Page Header */}
      <div>
        <p className="text-[10px] uppercase tracking-[0.25em] mb-2" style={{ color: 'var(--color-primary)' }}>
          Vendor Management
        </p>
        <h1 className="font-headline text-4xl text-[var(--color-on-surface)]">
          Vendor Accounts
        </h1>
        <p className="text-sm mt-1" style={{ color: 'var(--color-on-surface-variant)' }}>
          Review and manage vendor approvals on the platform.
        </p>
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
            placeholder="Search vendors..."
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
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="px-4 py-3 rounded-sm text-sm focus:outline-none"
          style={{
            background: 'white',
            border: '1.5px solid var(--color-outline-variant)',
            color: 'var(--color-on-surface)',
          }}
          onFocus={(e) => (e.target.style.borderColor = 'var(--color-primary)')}
          onBlur={(e) => (e.target.style.borderColor = 'var(--color-outline-variant)')}
        >
          <option value="">All Vendors</option>
          <option value="pending">Pending Approval</option>
          <option value="approved">Approved</option>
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
        isOpen={!!actionTarget && !!actionType}
        title={actionType === 'approve' ? 'Approve Vendor' : 'Revoke Vendor Access'}
        message={`Are you sure you want to ${actionType === 'approve' ? 'approve' : 'revoke access for'} ${actionTarget?.name || 'this vendor'}?`}
        confirmLabel={actionType === 'approve' ? 'Approve' : 'Revoke'}
        variant={actionType === 'reject' ? 'danger' : 'primary'}
        onConfirm={handleAction}
        onCancel={() => { setActionTarget(null); setActionType(null) }}
        loading={loading}
      />
    </div>
  )
}
