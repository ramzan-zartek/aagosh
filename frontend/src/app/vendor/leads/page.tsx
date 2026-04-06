'use client'

import { useState } from 'react'
import useSWR from 'swr'
import { vendorLeadService } from '@/services/api/vendor-lead-service'
import type { VendorLeadItem } from '@/types/vendor-portal'

type TabFilter = 'all' | 'unread'

function getInitial(name: string | null): string {
  if (!name) return '?'
  return name.trim().charAt(0).toUpperCase()
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

function MethodBadge({ method }: { method: string }) {
  if (method === 'whatsapp') {
    return (
      <div className="flex items-center gap-1.5 px-3 py-1">
        <span className="material-symbols-outlined text-green-600" style={{ fontSize: 16 }}>chat</span>
        <span className="text-[10px] font-bold uppercase tracking-widest text-stone-400">WhatsApp</span>
      </div>
    )
  }
  if (method === 'concierge') {
    return (
      <div className="flex items-center gap-1.5 px-3 py-1 bg-stone-50 rounded-full border border-stone-200/50">
        <span className="material-symbols-outlined text-amber-600" style={{ fontSize: 16, fontVariationSettings: "'FILL' 1" }}>concierge</span>
        <span className="text-[10px] font-bold uppercase tracking-widest text-stone-500">Concierge</span>
      </div>
    )
  }
  // call / default
  return (
    <div className="flex items-center gap-1.5 px-3 py-1">
      <span className="material-symbols-outlined text-blue-600" style={{ fontSize: 16 }}>call</span>
      <span className="text-[10px] font-bold uppercase tracking-widest text-stone-400">Call</span>
    </div>
  )
}

function DetailMethodBadge({ method }: { method: string }) {
  const isWhatsApp = method === 'whatsapp'
  const isConcierge = method === 'concierge'

  if (isConcierge) {
    return (
      <div className="flex items-center gap-3 bg-amber-50 p-4 rounded-sm border border-amber-100">
        <span className="material-symbols-outlined text-amber-700" style={{ fontVariationSettings: "'FILL' 1" }}>concierge</span>
        <div>
          <p className="text-xs font-bold text-amber-900 uppercase tracking-widest">Concierge Assisted</p>
          <p className="text-[10px] text-amber-800/70">Verified by Aagosh Curators</p>
        </div>
      </div>
    )
  }
  if (isWhatsApp) {
    return (
      <div className="flex items-center gap-3 bg-green-50 p-4 rounded-sm border border-green-100">
        <span className="material-symbols-outlined text-green-700">chat</span>
        <div>
          <p className="text-xs font-bold text-green-900 uppercase tracking-widest">WhatsApp</p>
          <p className="text-[10px] text-green-800/70">Direct WhatsApp inquiry</p>
        </div>
      </div>
    )
  }
  return (
    <div className="flex items-center gap-3 bg-blue-50 p-4 rounded-sm border border-blue-100">
      <span className="material-symbols-outlined text-blue-700">call</span>
      <div>
        <p className="text-xs font-bold text-blue-900 uppercase tracking-widest">Call Request</p>
        <p className="text-[10px] text-blue-800/70">Requested a callback</p>
      </div>
    </div>
  )
}

export default function VendorLeadsPage() {
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [tab, setTab] = useState<TabFilter>('all')

  const { data, isLoading } = useSWR('vendor-leads-list', () =>
    vendorLeadService.list().then((r) => r.data)
  )
  const { data: selectedLead } = useSWR(
    selectedId ? `vendor-lead-${selectedId}` : null,
    () => vendorLeadService.get(selectedId!).then((r) => r.data)
  )

  const leads: VendorLeadItem[] = data?.results ?? []
  const unreadLeads = leads.filter((l) => l.status === 'new')
  const filteredLeads = tab === 'unread' ? unreadLeads : leads

  return (
    <div className="flex flex-col h-full">
      {/* Page header */}
      <div className="flex items-end justify-between mb-8 px-1">
        <div>
          <h2 className="font-headline text-3xl text-[var(--color-on-surface)] mb-1">Recent Inquiries</h2>
          <p className="text-sm text-[var(--color-on-surface-variant)] italic">High-intent requests from the last 30 days</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setTab('all')}
            className={`px-4 py-2 text-xs font-bold uppercase tracking-widest rounded-sm transition-colors ${
              tab === 'all'
                ? 'bg-[var(--color-surface-container-low)] text-[var(--color-primary)] border border-[var(--color-primary-container)]/30'
                : 'bg-transparent text-stone-500 hover:text-[var(--color-primary)]'
            }`}
          >
            All Leads
          </button>
          <button
            onClick={() => setTab('unread')}
            className={`px-4 py-2 text-xs font-bold uppercase tracking-widest rounded-sm transition-colors ${
              tab === 'unread'
                ? 'bg-[var(--color-surface-container-low)] text-[var(--color-primary)] border border-[var(--color-primary-container)]/30'
                : 'bg-transparent text-stone-500 hover:text-[var(--color-primary)]'
            }`}
          >
            Unread {unreadLeads.length > 0 && `(${unreadLeads.length})`}
          </button>
        </div>
      </div>

      {isLoading ? (
        <p className="text-[var(--color-on-surface-variant)] py-8 text-center text-sm">Loading inquiries...</p>
      ) : !leads.length ? (
        <div className="text-center py-12 bg-white rounded-sm border border-stone-200">
          <span className="material-symbols-outlined text-stone-300 text-5xl block mb-3">inbox</span>
          <p className="text-[var(--color-on-surface-variant)] font-medium">No leads yet</p>
          <p className="text-sm text-stone-400 mt-1">Leads will appear here when users enquire about your listings</p>
        </div>
      ) : (
        <div className="flex gap-0 flex-1 min-h-0 rounded-sm border border-stone-200/30 overflow-hidden shadow-[var(--shadow-card)]">
          {/* Lead list — 2/3 */}
          <section className="flex-[2] overflow-y-auto border-r border-stone-200/20 bg-[var(--color-surface)]">
            <div className="space-y-0 divide-y divide-stone-100/60">
              {filteredLeads.map((lead) => {
                const isSelected = selectedId === lead.id
                const isNew = lead.status === 'new'
                return (
                  <div
                    key={lead.id}
                    onClick={() => setSelectedId(lead.id)}
                    className={`group relative flex items-center px-6 py-5 transition-all cursor-pointer border-l-4 ${
                      isSelected
                        ? 'bg-[var(--color-surface-container-low)] border-[var(--color-primary)]'
                        : 'bg-[var(--color-surface)] hover:bg-[var(--color-surface-container-low)] border-transparent'
                    }`}
                  >
                    {/* Avatar */}
                    <div className="w-11 h-11 rounded-full bg-[var(--color-surface-container)] flex items-center justify-center mr-5 shrink-0 border border-stone-200/40">
                      <span className="font-headline text-base text-[var(--color-primary)]">
                        {getInitial(lead.user_name)}
                      </span>
                    </div>

                    {/* Content grid */}
                    <div className="flex-1 grid grid-cols-4 gap-4 items-center min-w-0">
                      {/* Name + phone */}
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[var(--color-on-surface)] truncate">
                          {lead.user_name || 'Unknown'}
                        </p>
                        <p className="text-[10px] text-stone-500 font-medium">{lead.user_phone}</p>
                      </div>

                      {/* Listing */}
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-stone-600 truncate">
                          {lead.venue_title || lead.vendor_title || '—'}
                        </p>
                        <p className="text-[10px] text-stone-400 uppercase tracking-tighter">
                          {lead.venue_title ? 'Venue Booking' : 'Vendor Service'}
                        </p>
                      </div>

                      {/* Method badge */}
                      <div className="flex justify-center">
                        <MethodBadge method={lead.method} />
                      </div>

                      {/* Date + unread dot */}
                      <div className="text-right">
                        <p className="text-xs font-medium text-stone-400 uppercase">{formatDate(lead.created_at)}</p>
                        {isNew ? (
                          <span className="inline-block w-2 h-2 rounded-full bg-[var(--color-primary)] mt-1" />
                        ) : (
                          <p className="text-[10px] text-stone-400 font-medium mt-1">Read</p>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </section>

          {/* Detail panel — 1/3 */}
          <aside className="flex-1 bg-[var(--color-surface-container-low)] overflow-y-auto border-l border-stone-200/30">
            {selectedLead ? (
              <div className="p-8">
                {/* Detail header */}
                <div className="text-center mb-8">
                  <div className="relative inline-block mb-4">
                    <div className="w-24 h-24 rounded-full bg-[var(--color-surface-container)] flex items-center justify-center border-4 border-[var(--color-surface)] shadow-lg mx-auto">
                      <span className="font-headline text-4xl text-[var(--color-primary)]">
                        {getInitial(selectedLead.user_name)}
                      </span>
                    </div>
                    {selectedLead.status === 'new' && (
                      <div className="absolute bottom-1 right-1 bg-green-500 w-4 h-4 rounded-full border-2 border-[var(--color-surface)]" />
                    )}
                  </div>
                  <h3 className="font-headline text-2xl text-[var(--color-on-surface)]">
                    {selectedLead.user_name || 'Unknown'}
                  </h3>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[var(--color-primary)] font-bold mt-1">
                    Verified Premium Member
                  </p>
                </div>

                {/* Contact card */}
                <div className="bg-white rounded-sm p-6 shadow-[var(--shadow-soft)] mb-6">
                  <h4 className="text-[10px] uppercase tracking-widest text-stone-400 font-bold mb-4 border-b border-stone-100 pb-2">
                    Direct Contact
                  </h4>
                  <div className="space-y-4">
                    <a href={`tel:${selectedLead.user_phone}`} className="flex items-center gap-4 group/link">
                      <div className="w-10 h-10 rounded-sm bg-stone-50 flex items-center justify-center group-hover/link:bg-[var(--color-primary-container)] transition-colors">
                        <span className="material-symbols-outlined text-stone-400 group-hover/link:text-white">call</span>
                      </div>
                      <div>
                        <p className="text-[10px] text-stone-400 font-medium">Mobile</p>
                        <p className="text-sm font-bold text-[var(--color-on-surface)]">{selectedLead.user_phone || '—'}</p>
                      </div>
                    </a>
                    {selectedLead.user_email && (
                      <a href={`mailto:${selectedLead.user_email}`} className="flex items-center gap-4 group/link">
                        <div className="w-10 h-10 rounded-sm bg-stone-50 flex items-center justify-center group-hover/link:bg-[var(--color-primary-container)] transition-colors">
                          <span className="material-symbols-outlined text-stone-400 group-hover/link:text-white">mail</span>
                        </div>
                        <div>
                          <p className="text-[10px] text-stone-400 font-medium">Email</p>
                          <p className="text-sm font-bold text-[var(--color-on-surface)]">{selectedLead.user_email}</p>
                        </div>
                      </a>
                    )}
                  </div>
                </div>

                {/* Inquiry details */}
                <div className="space-y-6">
                  {/* Enquired listing */}
                  {(selectedLead.venue_title || selectedLead.vendor_title) && (
                    <div>
                      <h4 className="text-[10px] uppercase tracking-widest text-stone-400 font-bold mb-3">
                        Enquired Listing
                      </h4>
                      <div className="relative overflow-hidden rounded-md bg-[var(--color-surface-container)] border border-stone-200/40">
                        <div className="p-4">
                          <p className="font-headline text-sm text-[var(--color-on-surface)]">
                            {selectedLead.venue_title || selectedLead.vendor_title}
                          </p>
                          <p className="text-[10px] text-stone-400 uppercase tracking-tighter mt-0.5">
                            {selectedLead.venue_title ? 'Venue Booking' : 'Vendor Service'}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Method */}
                  <div>
                    <h4 className="text-[10px] uppercase tracking-widest text-stone-400 font-bold mb-3">
                      Submission Method
                    </h4>
                    <DetailMethodBadge method={selectedLead.method} />
                  </div>

                  {/* Requirements */}
                  {selectedLead.requirements && (
                    <div>
                      <h4 className="text-[10px] uppercase tracking-widest text-stone-400 font-bold mb-3">
                        Requirements &amp; Notes
                      </h4>
                      <div className="bg-white p-5 rounded-sm text-sm text-[var(--color-on-surface-variant)] leading-relaxed italic border-l-2 border-[var(--color-primary-container)] shadow-[var(--shadow-soft)]">
                        &ldquo;{selectedLead.requirements}&rdquo;
                      </div>
                    </div>
                  )}

                  {/* Extra details */}
                  {(selectedLead.event_date || selectedLead.guest_count) && (
                    <div className="grid grid-cols-2 gap-4">
                      {selectedLead.event_date && (
                        <div className="bg-white p-4 rounded-sm shadow-[var(--shadow-soft)]">
                          <p className="text-[10px] text-stone-400 uppercase tracking-widest font-bold mb-1">Event Date</p>
                          <p className="text-sm font-semibold text-[var(--color-on-surface)]">{selectedLead.event_date}</p>
                        </div>
                      )}
                      {selectedLead.guest_count && (
                        <div className="bg-white p-4 rounded-sm shadow-[var(--shadow-soft)]">
                          <p className="text-[10px] text-stone-400 uppercase tracking-widest font-bold mb-1">Guests</p>
                          <p className="text-sm font-semibold text-[var(--color-on-surface)]">{selectedLead.guest_count}</p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Date */}
                  <div className="pt-2 border-t border-stone-100">
                    <p className="text-[10px] text-stone-400 uppercase tracking-widest font-bold mb-1">Received</p>
                    <p className="text-sm text-[var(--color-on-surface-variant)]">
                      {new Date(selectedLead.created_at).toLocaleString('en-IN', {
                        day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
                      })}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center p-8 text-center">
                <span className="material-symbols-outlined text-stone-300 text-5xl block mb-3">person_search</span>
                <p className="text-[var(--color-on-surface-variant)] text-sm font-medium">Select a lead to view details</p>
                <p className="text-stone-400 text-xs mt-1">Click any inquiry from the list</p>
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  )
}
