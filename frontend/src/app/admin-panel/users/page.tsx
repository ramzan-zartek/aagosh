'use client'

import { useState } from 'react'
import useSWR from 'swr'
import { adminService } from '@/services/api/admin-service'
import { DataTable } from '@/components/admin/data-table'
import type { AdminUser } from '@/types/admin'

export default function AdminUsersPage() {
  const [search, setSearch] = useState('')
  const { data, isLoading } = useSWR(['admin-users', search], () =>
    adminService.listUsers({ search: search || undefined }).then((r) => r.data)
  )

  const columns = [
    { key: 'name', label: 'Name', render: (u: AdminUser) => u.name || '—' },
    { key: 'phone', label: 'Phone', render: (u: AdminUser) => u.phone || '—' },
    { key: 'email', label: 'Email', render: (u: AdminUser) => u.email || '—' },
    { key: 'created_at', label: 'Registered', render: (u: AdminUser) => new Date(u.created_at).toLocaleDateString('en-IN') },
    { key: 'last_login', label: 'Last Login', render: (u: AdminUser) => u.last_login ? new Date(u.last_login).toLocaleDateString('en-IN') : 'Never' },
  ]

  return (
    <div className="p-8 space-y-8 max-w-7xl">
      {/* Page Header */}
      <div>
        <p className="text-[10px] uppercase tracking-[0.25em] mb-2" style={{ color: 'var(--color-primary)' }}>
          User Management
        </p>
        <h1 className="font-headline text-4xl text-[var(--color-on-surface)]">
          Registered Users
        </h1>
        <p className="text-sm mt-1" style={{ color: 'var(--color-on-surface-variant)' }}>
          All platform users and their account activity.
        </p>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-[18px]"
          style={{ color: 'var(--color-outline)' }}>
          search
        </span>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, phone, or email..."
          className="pl-12 pr-4 py-3 rounded-sm text-sm w-96 focus:outline-none"
          style={{
            background: 'white',
            border: '1.5px solid var(--color-outline-variant)',
            color: 'var(--color-on-surface)',
          }}
          onFocus={(e) => (e.target.style.borderColor = 'var(--color-primary)')}
          onBlur={(e) => (e.target.style.borderColor = 'var(--color-outline-variant)')}
        />
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={data?.results || []}
        totalCount={data?.count || 0}
        loading={isLoading}
      />
    </div>
  )
}
