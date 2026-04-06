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
    <div>
      <h1 className="text-2xl font-bold mb-6">Users</h1>
      <div className="mb-4">
        <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, phone, or email..." className="px-4 py-2 border border-gray-300 rounded-lg text-sm w-80 focus:outline-none focus:ring-2 focus:ring-gray-400" />
      </div>
      <DataTable columns={columns} data={data?.results || []} totalCount={data?.count || 0} loading={isLoading} />
    </div>
  )
}
