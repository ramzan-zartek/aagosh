'use client'

import { useState } from 'react'
import useSWR, { mutate } from 'swr'
import { adminService } from '@/services/api/admin-service'
import { DataTable } from '@/components/admin/data-table'
import type { AdminLead } from '@/types/admin'

const METHOD_CONFIG: Record<string, { label: string; icon: string; color: string }> = {
  call: { label: 'Call', icon: 'call', color: '#1565c0' },
  whatsapp: { label: 'WhatsApp', icon: 'chat', color: '#2e7d32' },
  concierge: { label: 'Concierge', icon: 'support_agent', color: 'var(--color-primary)' },
}

const STATUS_CLASSES: Record<string, string> = {
  new: 'badge-pending',
  in_progress: 'badge-draft',
  closed: 'badge-published',
}

export default function AdminLeadsPage() {
  const [methodFilter, setMethodFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [search, setSearch] = useState('')
  const [selectedLead, setSelectedLead] = useState<AdminLead | null>(null)
  const [notes, setNotes] = useState('')
  const [newStatus, setNewStatus] = useState('')
  const [saving, setSaving] = useState(false)

  const swrKey = ['admin-leads', methodFilter, statusFilter, search]
  const { data, isLoading } = useSWR(swrKey, () =>
    adminService.listLeads({ method: methodFilter || undefined, status: statusFilter || undefined, search: search || undefined }).then((r) => r.data)
  )

  const handleSelectLead = async (lead: AdminLead) => {
    try {
      const { data: detail } = await adminService.getLead(lead.id)
      setSelectedLead(detail)
      setNotes(detail.notes || '')
      setNewStatus(detail.status)
    } catch {}
  }

  const handleUpdateLead = async () => {
    if (!selectedLead) return
    setSaving(true)
    try {
      await adminService.updateLead(selectedLead.id, { status: newStatus, notes })
      mutate(swrKey)
      setSelectedLead(null)
    } catch {}
    setSaving(false)
  }

  const columns = [
    { key: 'user_name', label: 'User', render: (l: AdminLead) => (
      <div>
        <p className="font-medium text-[var(--color-on-surface)]">{l.user_name || 'Unknown'}</p>
        <p className="text-xs mt-0.5" style={{ color: 'var(--color-on-surface-variant)' }}>{l.user_phone}</p>
      </div>
    )},
    { key: 'target', label: 'Listing', render: (l: AdminLead) => (
      <span className="text-sm text-[var(--color-on-surface)]">{l.venue_title || l.vendor_title || '—'}</span>
    )},
    { key: 'method', label: 'Channel', render: (l: AdminLead) => {
      const cfg = METHOD_CONFIG[l.method]
      return cfg ? (
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-[16px]" style={{ color: cfg.color }}>{cfg.icon}</span>
          <span className="text-xs font-medium uppercase tracking-wide" style={{ color: cfg.color }}>{cfg.label}</span>
        </div>
      ) : <span className="text-sm">{l.method}</span>
    }},
    { key: 'status', label: 'Status', render: (l: AdminLead) => (
      <span className={`px-2.5 py-1 rounded-sm text-xs font-medium uppercase tracking-wide ${STATUS_CLASSES[l.status] || 'badge-draft'}`}>
        {l.status.replace('_', ' ')}
      </span>
    )},
    { key: 'created_at', label: 'Date', render: (l: AdminLead) => new Date(l.created_at).toLocaleDateString('en-IN') },
  ]

  const inputStyle = {
    background: 'var(--color-surface-container-low)',
    border: '1.5px solid var(--color-outline-variant)',
    color: 'var(--color-on-surface)',
  }

  return (
    <div className="p-8 space-y-8 max-w-7xl">
      {/* Page Header */}
      <div>
        <p className="text-[10px] uppercase tracking-[0.25em] mb-2" style={{ color: 'var(--color-primary)' }}>
          Lead Management
        </p>
        <h1 className="font-headline text-4xl text-[var(--color-on-surface)]">
          Concierge Lead Tracking
        </h1>
        <p className="text-sm mt-1" style={{ color: 'var(--color-on-surface-variant)' }}>
          Monitor and manage all enquiries generated through the platform.
        </p>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4 flex-wrap">
        <div className="relative">
          <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-[18px]"
            style={{ color: 'var(--color-outline)' }}>
            search
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or phone..."
            className="pl-12 pr-4 py-3 rounded-sm text-sm w-64 focus:outline-none input-editorial"
            style={inputStyle}
          />
        </div>
        <select
          value={methodFilter}
          onChange={(e) => setMethodFilter(e.target.value)}
          className="px-4 py-3 rounded-sm text-sm focus:outline-none input-editorial"
          style={inputStyle}
        >
          <option value="">All Channels</option>
          <option value="call">Call</option>
          <option value="whatsapp">WhatsApp</option>
          <option value="concierge">Concierge</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-3 rounded-sm text-sm focus:outline-none input-editorial"
          style={inputStyle}
        >
          <option value="">All Status</option>
          <option value="new">New</option>
          <option value="in_progress">In Progress</option>
          <option value="closed">Closed</option>
        </select>
      </div>

      {/* Split Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Table */}
        <div className="lg:col-span-2">
          <DataTable
            columns={columns}
            data={data?.results || []}
            totalCount={data?.count || 0}
            loading={isLoading}
            onRowClick={handleSelectLead}
          />
        </div>

        {/* Detail Panel */}
        <div className="rounded-sm overflow-hidden"
          style={{ background: 'white', border: '1px solid var(--color-outline-variant)', boxShadow: 'var(--shadow-card)' }}>
          {selectedLead ? (
            <div>
              {/* Panel Header */}
              <div className="px-6 py-5" style={{ borderBottom: '1px solid var(--color-outline-variant)', background: 'var(--color-surface-container-low)' }}>
                <h3 className="font-headline text-xl text-[var(--color-on-surface)]">Lead Details</h3>
                <p className="text-xs mt-1" style={{ color: 'var(--color-on-surface-variant)' }}>
                  #{selectedLead.id} · {new Date(selectedLead.created_at).toLocaleDateString('en-IN')}
                </p>
              </div>

              {/* Info */}
              <div className="px-6 py-5 space-y-3">
                {[
                  { label: 'Name', value: selectedLead.user_name || 'N/A', icon: 'person' },
                  { label: 'Phone', value: selectedLead.user_phone, icon: 'call' },
                  ...(selectedLead.user_email ? [{ label: 'Email', value: selectedLead.user_email, icon: 'mail' }] : []),
                  { label: 'Listing', value: selectedLead.venue_title || selectedLead.vendor_title || '—', icon: 'location_on' },
                  { label: 'Channel', value: METHOD_CONFIG[selectedLead.method]?.label || selectedLead.method, icon: 'chat' },
                ].map((row) => (
                  <div key={row.label} className="flex items-start gap-3">
                    <span className="material-symbols-outlined text-[16px] mt-0.5 flex-shrink-0"
                      style={{ color: 'var(--color-outline)' }}>
                      {row.icon}
                    </span>
                    <div>
                      <p className="text-[10px] uppercase tracking-widest" style={{ color: 'var(--color-on-surface-variant)' }}>
                        {row.label}
                      </p>
                      <p className="text-sm text-[var(--color-on-surface)]">{row.value}</p>
                    </div>
                  </div>
                ))}

                {selectedLead.requirements && (
                  <div className="mt-2">
                    <p className="text-[10px] uppercase tracking-widest mb-1" style={{ color: 'var(--color-on-surface-variant)' }}>
                      Requirements
                    </p>
                    <p className="text-sm p-3 rounded-sm" style={{ background: 'var(--color-surface-container-low)', color: 'var(--color-on-surface)' }}>
                      {selectedLead.requirements}
                    </p>
                  </div>
                )}

                <div className="flex gap-4">
                  {selectedLead.event_date && (
                    <div>
                      <p className="text-[10px] uppercase tracking-widest" style={{ color: 'var(--color-on-surface-variant)' }}>Event Date</p>
                      <p className="text-sm text-[var(--color-on-surface)]">{selectedLead.event_date}</p>
                    </div>
                  )}
                  {selectedLead.guest_count && (
                    <div>
                      <p className="text-[10px] uppercase tracking-widest" style={{ color: 'var(--color-on-surface-variant)' }}>Guests</p>
                      <p className="text-sm text-[var(--color-on-surface)]">{selectedLead.guest_count}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Update Section */}
              <div className="px-6 py-5 space-y-4" style={{ borderTop: '1px solid var(--color-outline-variant)' }}>
                <div>
                  <label className="block text-[11px] uppercase tracking-widest mb-2"
                    style={{ color: 'var(--color-on-surface-variant)' }}>
                    Status
                  </label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-sm text-sm focus:outline-none input-editorial"
                    style={{ background: 'var(--color-surface-container-low)', border: '1.5px solid var(--color-outline-variant)', color: 'var(--color-on-surface)' }}
                  >
                    <option value="new">New</option>
                    <option value="in_progress">In Progress</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-widest mb-2"
                    style={{ color: 'var(--color-on-surface-variant)' }}>
                    Internal Notes
                  </label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={3}
                    className="w-full px-4 py-2.5 rounded-sm text-sm focus:outline-none input-editorial resize-none"
                    style={{ background: 'var(--color-surface-container-low)', border: '1.5px solid var(--color-outline-variant)', color: 'var(--color-on-surface)' }}
                    placeholder="Add internal notes..."
                  />
                </div>
                <button
                  onClick={handleUpdateLead}
                  disabled={saving}
                  className="btn-gold w-full py-2.5 rounded-sm text-xs tracking-widest uppercase disabled:opacity-50"
                >
                  {saving ? 'Updating...' : 'Update Lead'}
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
              <span className="material-symbols-outlined text-4xl mb-3" style={{ color: 'var(--color-outline)' }}>
                inbox
              </span>
              <p className="text-sm font-medium text-[var(--color-on-surface)]">No Lead Selected</p>
              <p className="text-xs mt-1" style={{ color: 'var(--color-on-surface-variant)' }}>
                Click a lead from the table to view details.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
