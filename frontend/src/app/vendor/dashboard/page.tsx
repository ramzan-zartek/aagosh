'use client'

import Link from 'next/link'
import useSWR from 'swr'
import { vendorPortalService } from '@/services/api/vendor-portal-service'
import { vendorLeadService } from '@/services/api/vendor-lead-service'
import { useAuth } from '@/hooks/use-auth'
import type { VendorLeadItem } from '@/types/vendor-portal'

const CONTACT_METHOD_LABELS: Record<string, { label: string; icon: string; color: string }> = {
  whatsapp: { label: 'WhatsApp', icon: 'chat', color: 'text-green-600' },
  call: { label: 'Call Request', icon: 'call', color: 'text-blue-600' },
  concierge: { label: 'Concierge', icon: 'support_agent', color: 'text-amber-600' },
}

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
  const totalLeads = leads?.count || 0
  const newLeads = leads?.results?.filter((l: VendorLeadItem) => l.status === 'new').length || 0
  const recentLeads = leads?.results?.slice(0, 5) || []

  const businessName = user?.name || 'Your Business'

  return (
    <div className="p-8 space-y-10 max-w-7xl">
      {/* Welcome Header */}
      <section>
        <h2 className="font-headline text-4xl text-[var(--color-on-surface)] mb-2">
          Welcome back, <span className="italic">{businessName}</span>
        </h2>
        <p className="text-[var(--color-on-surface-variant)] text-sm tracking-wide uppercase font-medium" style={{ letterSpacing: '0.08em' }}>
          Your editorial performance overview for the last 30 days.
        </p>
      </section>

      {/* Key Metrics Grid */}
      <section className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {/* Stat Card: Total Listings */}
        <div className="bg-white p-6 rounded-md shadow-sm border-b-2 border-transparent hover:border-[var(--color-primary)] transition-all group cursor-default">
          <p className="text-[10px] font-medium uppercase tracking-widest text-stone-400 mb-1">Total Listings</p>
          <h3 className="text-3xl font-headline text-[var(--color-on-surface)] group-hover:text-[var(--color-primary)] transition-colors">
            {String(allListings.length).padStart(2, '0')}
          </h3>
        </div>

        {/* Stat Card: Published */}
        <div className="bg-white p-6 rounded-md shadow-sm border-b-2 border-transparent hover:border-[var(--color-primary)] transition-all group cursor-default">
          <p className="text-[10px] font-medium uppercase tracking-widest text-stone-400 mb-1">Published</p>
          <h3 className="text-3xl font-headline text-[var(--color-on-surface)] group-hover:text-[var(--color-primary)] transition-colors">
            {String(published).padStart(2, '0')}
          </h3>
        </div>

        {/* Stat Card: Pending Review */}
        <div className="bg-white p-6 rounded-md shadow-sm border-b-2 border-transparent hover:border-[var(--color-primary)] transition-all group cursor-default">
          <p className="text-[10px] font-medium uppercase tracking-widest text-stone-400 mb-1">Pending Review</p>
          <h3 className="text-3xl font-headline text-amber-600 group-hover:text-amber-700 transition-colors">
            {String(pending).padStart(2, '0')}
          </h3>
        </div>

        {/* Stat Card: Profile Views */}
        <div className="bg-white p-6 rounded-md shadow-sm border-b-2 border-transparent hover:border-[var(--color-primary)] transition-all group cursor-default">
          <p className="text-[10px] font-medium uppercase tracking-widest text-stone-400 mb-1">Profile Views</p>
          <h3 className="text-3xl font-headline text-[var(--color-on-surface)] group-hover:text-[var(--color-primary)] transition-colors">
            {totalViews >= 1000 ? `${(totalViews / 1000).toFixed(1)}k` : totalViews}
          </h3>
        </div>

        {/* Stat Card: Total Leads */}
        <div className="bg-white p-6 rounded-md shadow-sm border-b-2 border-transparent hover:border-[var(--color-primary)] transition-all group cursor-default">
          <p className="text-[10px] font-medium uppercase tracking-widest text-stone-400 mb-1">Total Leads</p>
          <h3 className="text-3xl font-headline text-[var(--color-on-surface)] group-hover:text-[var(--color-primary)] transition-colors">
            {totalLeads}
          </h3>
        </div>

        {/* Stat Card: New Leads — highlighted */}
        <div className="bg-amber-50 p-6 rounded-md shadow-sm border-b-2 border-amber-600 cursor-default">
          <p className="text-[10px] font-medium uppercase tracking-widest text-amber-800 mb-1">New Leads</p>
          <h3 className="text-3xl font-headline text-amber-900">
            {String(newLeads).padStart(2, '0')}
          </h3>
        </div>
      </section>

      {/* Main Content Layout */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Recent Leads */}
        <div className="lg:col-span-8 bg-[var(--color-surface-container-low)] rounded-xl p-8">
          <div className="flex justify-between items-end mb-8">
            <div>
              <h3 className="font-headline text-2xl text-[var(--color-on-surface)]">Recent Lead Notifications</h3>
              <p className="text-[var(--color-on-surface-variant)] text-sm mt-1">High-intent inquiries from luxury planners.</p>
            </div>
            <Link
              href="/vendor/leads"
              className="text-[var(--color-primary)] text-xs font-medium uppercase tracking-widest border-b border-[var(--color-primary)]/30 hover:border-[var(--color-primary)] transition-all pb-0.5"
            >
              View All Inbox
            </Link>
          </div>

          <div className="space-y-4">
            {recentLeads.length === 0 ? (
              <div className="py-12 text-center">
                <span className="material-symbols-outlined text-4xl text-stone-300 block mb-3">inbox</span>
                <p className="text-[var(--color-on-surface-variant)] text-sm">No leads yet. Leads will appear here when users enquire about your listings.</p>
              </div>
            ) : (
              recentLeads.map((lead: VendorLeadItem) => {
                const method = CONTACT_METHOD_LABELS[lead.method] || { label: lead.method, icon: 'mail', color: 'text-stone-500' }
                const isUnread = lead.status === 'new'
                return (
                  <div
                    key={lead.id}
                    className="bg-white p-5 flex items-center justify-between group hover:shadow-md transition-shadow cursor-pointer"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-stone-100 rounded-full flex items-center justify-center text-stone-400 group-hover:bg-amber-50 group-hover:text-amber-600 transition-colors flex-shrink-0">
                        <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>person</span>
                      </div>
                      <div>
                        <h4 className="font-headline text-lg text-[var(--color-on-surface)]">
                          {lead.user_name || 'Unknown'}
                        </h4>
                        <p className="text-xs text-stone-400 font-medium">
                          {lead.venue_title || lead.vendor_title || 'Enquiry'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-6">
                      <div className="flex items-center gap-2 px-3 py-1 bg-stone-100 rounded-full">
                        <span className={`material-symbols-outlined text-sm ${method.color}`}>{method.icon}</span>
                        <span className="text-[10px] font-medium uppercase tracking-tighter text-stone-600">{method.label}</span>
                      </div>
                      {isUnread ? (
                        <span className="px-3 py-1 bg-amber-100 text-amber-800 text-[10px] font-medium uppercase tracking-widest rounded-sm">
                          Unread
                        </span>
                      ) : (
                        <span className="px-3 py-1 bg-stone-100 text-stone-500 text-[10px] font-medium uppercase tracking-widest rounded-sm">
                          Responded
                        </span>
                      )}
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>

        {/* Editorial Promo Card */}
        <div className="lg:col-span-4">
          <div className="relative bg-stone-900 h-full rounded-xl overflow-hidden flex flex-col justify-end p-8 min-h-[400px]">
            {/* Background gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-stone-900 via-stone-900/60 to-stone-800/30" />
            <div className="relative z-10">
              <span className="text-[10px] font-medium text-[var(--color-primary-container)] tracking-[0.2em] uppercase mb-4 block">
                Platform Insight
              </span>
              <h3 className="font-headline text-3xl text-white mb-4 italic leading-tight">
                Elevate your presence with Featured Editorial.
              </h3>
              <p className="text-stone-300 text-sm leading-relaxed mb-8">
                Increase visibility by 40% among premium planners by upgrading to a curated spotlight.
              </p>
              <button className="btn-gold px-6 py-3 rounded-sm text-xs tracking-widest uppercase w-full">
                Learn More
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
