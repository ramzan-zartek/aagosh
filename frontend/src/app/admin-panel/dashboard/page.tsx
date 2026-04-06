'use client'

import Link from 'next/link'
import useSWR from 'swr'
import { adminService } from '@/services/api/admin-service'

export default function AdminDashboardPage() {
  const { data: stats } = useSWR('admin-stats', () => adminService.getStats().then((r) => r.data))

  const primaryStats = [
    {
      label: 'Total Lead Generation',
      value: (stats?.leads.this_month ?? '—'),
      sub: `${stats?.leads.today ?? 0} today · ${stats?.leads.this_week ?? 0} this week`,
      icon: 'inbox',
      highlight: false,
    },
    {
      label: 'Active Listings',
      value: (stats?.venues.total ?? '—'),
      sub: `${stats?.venues.pending ?? 0} pending review`,
      icon: 'location_city',
      highlight: false,
    },
    {
      label: 'New Leads',
      value: (stats?.leads.concierge_pending ?? '—'),
      sub: 'Concierge awaiting attention',
      icon: 'support_agent',
      highlight: true,
    },
    {
      label: 'Vendor Listings',
      value: (stats?.vendor_listings.total ?? '—'),
      sub: `${stats?.vendor_listings.pending ?? 0} pending review`,
      icon: 'list_alt',
      highlight: false,
    },
  ]

  const secondaryStats = [
    { label: 'Total Users', value: stats?.users.total ?? '—', icon: 'group' },
    { label: 'Total Vendors', value: stats?.vendors.total ?? '—', icon: 'storefront' },
    { label: 'Leads This Week', value: stats?.leads.this_week ?? '—', icon: 'trending_up' },
    { label: 'Leads Today', value: stats?.leads.today ?? '—', icon: 'today' },
  ]

  return (
    <div className="p-8 space-y-10 max-w-7xl">
      {/* Page Header */}
      <section>
        <p className="text-[10px] uppercase tracking-[0.25em] mb-2" style={{ color: 'var(--color-primary)' }}>
          Administrative Overview
        </p>
        <h2 className="font-headline text-4xl text-[var(--color-on-surface)] mb-2">
          Marketplace Overview
        </h2>
        <p className="text-sm" style={{ color: 'var(--color-on-surface-variant)', letterSpacing: '0.05em' }}>
          Real-time platform performance and operational metrics.
        </p>
      </section>

      {/* Primary Stats */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {primaryStats.map((card) => (
          <div
            key={card.label}
            className="p-6 rounded-sm transition-all group cursor-default"
            style={card.highlight ? {
              background: 'linear-gradient(135deg, rgba(119,90,25,0.08) 0%, rgba(197,160,89,0.12) 100%)',
              border: '1.5px solid rgba(197,160,89,0.35)',
              boxShadow: '0 2px 12px rgba(119,90,25,0.08)',
            } : {
              background: 'white',
              border: '1px solid var(--color-outline-variant)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="w-10 h-10 flex items-center justify-center rounded-sm"
                style={card.highlight
                  ? { background: 'rgba(197,160,89,0.15)' }
                  : { background: 'var(--color-surface-container-low)' }}>
                <span className="material-symbols-outlined text-[20px]"
                  style={{ color: card.highlight ? 'var(--color-primary)' : 'var(--color-on-surface-variant)' }}>
                  {card.icon}
                </span>
              </div>
              {card.highlight && (
                <span className="text-[9px] uppercase tracking-widest px-2 py-1 rounded-sm font-medium"
                  style={{ background: 'rgba(119,90,25,0.1)', color: 'var(--color-primary)' }}>
                  Priority
                </span>
              )}
            </div>
            <p className="text-[10px] uppercase tracking-widest mb-1"
              style={{ color: card.highlight ? 'var(--color-primary)' : 'var(--color-on-surface-variant)' }}>
              {card.label}
            </p>
            <h3 className="font-headline text-4xl mb-1"
              style={{ color: card.highlight ? 'var(--color-primary)' : 'var(--color-on-surface)' }}>
              {String(card.value).padStart(2, '0')}
            </h3>
            {card.sub && (
              <p className="text-[11px]" style={{ color: card.highlight ? 'var(--color-primary)' : 'var(--color-on-surface-variant)' }}>
                {card.sub}
              </p>
            )}
          </div>
        ))}
      </section>

      {/* Secondary Stats */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {secondaryStats.map((card) => (
          <div
            key={card.label}
            className="p-5 rounded-sm flex items-center gap-4"
            style={{
              background: 'var(--color-surface-container-low)',
              border: '1px solid var(--color-outline-variant)',
            }}
          >
            <span className="material-symbols-outlined text-[22px]"
              style={{ color: 'var(--color-outline)' }}>
              {card.icon}
            </span>
            <div>
              <p className="font-headline text-2xl text-[var(--color-on-surface)]">{card.value}</p>
              <p className="text-[10px] uppercase tracking-widest" style={{ color: 'var(--color-on-surface-variant)' }}>
                {card.label}
              </p>
            </div>
          </div>
        ))}
      </section>

      {/* Main Content */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Concierge Lead Tracking */}
        <div className="lg:col-span-8 rounded-sm overflow-hidden"
          style={{ background: 'var(--color-surface-container-low)', border: '1px solid var(--color-outline-variant)' }}>
          <div className="px-8 py-6 flex items-end justify-between"
            style={{ borderBottom: '1px solid var(--color-outline-variant)' }}>
            <div>
              <h3 className="font-headline text-2xl text-[var(--color-on-surface)]">
                Concierge Lead Tracking
              </h3>
              <p className="text-sm mt-1" style={{ color: 'var(--color-on-surface-variant)' }}>
                High-intent enquiries awaiting assignment.
              </p>
            </div>
            <Link
              href="/admin-panel/leads"
              className="text-xs uppercase tracking-widest pb-0.5 transition-all"
              style={{ color: 'var(--color-primary)', borderBottom: '1px solid rgba(119,90,25,0.3)' }}
              onMouseEnter={(e) => (e.currentTarget.style.borderBottomColor = 'var(--color-primary)')}
              onMouseLeave={(e) => (e.currentTarget.style.borderBottomColor = 'rgba(119,90,25,0.3)')}
            >
              View All Leads
            </Link>
          </div>

          <div className="p-8">
            <div className="space-y-3">
              {[
                { label: 'Concierge Requests Pending', value: stats?.leads.concierge_pending ?? 0, icon: 'support_agent', urgent: true },
                { label: 'New Leads (Unassigned)', value: stats?.leads.today ?? 0, icon: 'mark_email_unread', urgent: false },
                { label: 'Total This Month', value: stats?.leads.this_month ?? 0, icon: 'calendar_month', urgent: false },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between px-5 py-4 rounded-sm"
                  style={{
                    background: item.urgent ? 'rgba(197,160,89,0.06)' : 'white',
                    border: `1px solid ${item.urgent ? 'rgba(197,160,89,0.25)' : 'var(--color-outline-variant)'}`,
                  }}>
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-[20px]"
                      style={{ color: item.urgent ? 'var(--color-primary)' : 'var(--color-outline)' }}>
                      {item.icon}
                    </span>
                    <span className="text-sm font-medium text-[var(--color-on-surface)]">{item.label}</span>
                  </div>
                  <span className="font-headline text-2xl"
                    style={{ color: item.urgent ? 'var(--color-primary)' : 'var(--color-on-surface)' }}>
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Quick Links */}
        <div className="lg:col-span-4 space-y-4">
          {/* Venues Catalog */}
          <div className="p-6 rounded-sm"
            style={{ background: 'white', border: '1px solid var(--color-outline-variant)', boxShadow: 'var(--shadow-card)' }}>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 flex items-center justify-center rounded-sm"
                style={{ background: 'var(--color-surface-container-low)' }}>
                <span className="material-symbols-outlined text-[20px]" style={{ color: 'var(--color-primary)' }}>
                  location_city
                </span>
              </div>
              <div>
                <h4 className="font-headline text-lg text-[var(--color-on-surface)]">Venues Catalog</h4>
                <p className="text-xs" style={{ color: 'var(--color-on-surface-variant)' }}>
                  {stats?.venues.total ?? 0} total · {stats?.venues.pending ?? 0} pending
                </p>
              </div>
            </div>
            <Link href="/admin-panel/listings?tab=venues"
              className="btn-ghost flex items-center justify-center gap-2 w-full py-2.5 rounded-sm text-xs tracking-widest uppercase">
              <span className="material-symbols-outlined text-[16px]">open_in_new</span>
              Manage Venues
            </Link>
          </div>

          {/* Artisan Vendors */}
          <div className="p-6 rounded-sm"
            style={{ background: 'white', border: '1px solid var(--color-outline-variant)', boxShadow: 'var(--shadow-card)' }}>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 flex items-center justify-center rounded-sm"
                style={{ background: 'var(--color-surface-container-low)' }}>
                <span className="material-symbols-outlined text-[20px]" style={{ color: 'var(--color-primary)' }}>
                  storefront
                </span>
              </div>
              <div>
                <h4 className="font-headline text-lg text-[var(--color-on-surface)]">Artisan Vendors</h4>
                <p className="text-xs" style={{ color: 'var(--color-on-surface-variant)' }}>
                  {stats?.vendors.total ?? 0} total · {stats?.vendors.pending ?? 0} pending
                </p>
              </div>
            </div>
            <Link href="/admin-panel/vendors"
              className="btn-ghost flex items-center justify-center gap-2 w-full py-2.5 rounded-sm text-xs tracking-widest uppercase">
              <span className="material-symbols-outlined text-[16px]">open_in_new</span>
              Manage Vendors
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
