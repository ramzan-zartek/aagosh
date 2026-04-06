'use client'

import useSWR from 'swr'
import { adminService } from '@/services/api/admin-service'

export default function AdminDashboardPage() {
  const { data: stats } = useSWR('admin-stats', () => adminService.getStats().then((r) => r.data))

  const cards = [
    { label: 'Total Users', value: stats?.users.total ?? '—', icon: '👥' },
    { label: 'Total Vendors', value: stats?.vendors.total ?? '—', icon: '🏪', sub: `${stats?.vendors.pending ?? 0} pending` },
    { label: 'Venues', value: stats?.venues.total ?? '—', icon: '🏛️', sub: `${stats?.venues.pending ?? 0} pending` },
    { label: 'Vendor Listings', value: stats?.vendor_listings.total ?? '—', icon: '📋', sub: `${stats?.vendor_listings.pending ?? 0} pending` },
    { label: 'Leads Today', value: stats?.leads.today ?? '—', icon: '📩' },
    { label: 'Leads This Week', value: stats?.leads.this_week ?? '—', icon: '📅' },
    { label: 'Leads This Month', value: stats?.leads.this_month ?? '—', icon: '📆' },
    { label: 'Concierge Pending', value: stats?.leads.concierge_pending ?? '—', icon: '🎯' },
  ]

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Dashboard</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => (
          <div key={card.label} className="bg-white rounded-xl border border-gray-200 p-5">
            <div className="flex items-center gap-3">
              <span className="text-2xl">{card.icon}</span>
              <div>
                <p className="text-2xl font-bold">{card.value}</p>
                <p className="text-sm text-gray-500">{card.label}</p>
                {'sub' in card && card.sub && <p className="text-xs text-orange-500 mt-0.5">{card.sub}</p>}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
