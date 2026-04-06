'use client'

import useSWR from 'swr'
import { vendorPortalService } from '@/services/api/vendor-portal-service'
import { vendorLeadService } from '@/services/api/vendor-lead-service'
import { StatsCard } from '@/components/vendor/stats-card'
import { useAuth } from '@/hooks/use-auth'

export default function VendorDashboardPage() {
  const { user } = useAuth()

  const { data: venueListings } = useSWR('vendor-venues', () =>
    vendorPortalService.listVenues().then((r) => r.data)
  )
  const { data: vendorListings } = useSWR('vendor-listings', () =>
    vendorPortalService.listVendorListings().then((r) => r.data)
  )
  const { data: leads } = useSWR('vendor-leads', () =>
    vendorLeadService.list().then((r) => r.data)
  )

  const allListings = [...(venueListings?.results || []), ...(vendorListings?.results || [])]
  const published = allListings.filter((l) => l.status === 'published').length
  const pending = allListings.filter((l) => l.status === 'pending').length
  const totalViews = allListings.reduce((sum, l) => sum + (l.view_count || 0), 0)

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Welcome, {user?.name || 'Vendor'}</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatsCard icon="📋" label="Total Listings" value={allListings.length} />
        <StatsCard icon="✅" label="Published" value={published} />
        <StatsCard icon="⏳" label="Pending Review" value={pending} />
        <StatsCard icon="👀" label="Total Views" value={totalViews} />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <StatsCard icon="📩" label="Total Leads" value={leads?.count || 0} />
        <StatsCard icon="🆕" label="New Leads" value={leads?.results?.filter((l) => l.status === 'new').length || 0} />
      </div>
    </div>
  )
}
