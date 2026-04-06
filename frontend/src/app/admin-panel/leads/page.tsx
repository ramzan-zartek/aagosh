'use client'

import { useState } from 'react'
import useSWR, { mutate } from 'swr'
import { adminService } from '@/services/api/admin-service'
import { DataTable } from '@/components/admin/data-table'
import type { AdminLead } from '@/types/admin'

const METHOD_LABELS: Record<string, string> = { call: '📞 Call', whatsapp: '💬 WhatsApp', concierge: '🎯 Concierge' }
const STATUS_STYLES: Record<string, string> = { new: 'bg-blue-50 text-blue-700', in_progress: 'bg-yellow-50 text-yellow-700', closed: 'bg-gray-100 text-gray-600' }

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
      <div><p className="font-medium">{l.user_name || 'Unknown'}</p><p className="text-xs text-gray-500">{l.user_phone}</p></div>
    )},
    { key: 'target', label: 'Listing', render: (l: AdminLead) => l.venue_title || l.vendor_title || '—' },
    { key: 'method', label: 'Method', render: (l: AdminLead) => METHOD_LABELS[l.method] || l.method },
    { key: 'status', label: 'Status', render: (l: AdminLead) => (
      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_STYLES[l.status] || ''}`}>{l.status.replace('_', ' ')}</span>
    )},
    { key: 'created_at', label: 'Date', render: (l: AdminLead) => new Date(l.created_at).toLocaleDateString('en-IN') },
  ]

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Leads</h1>
      <div className="flex gap-3 mb-4">
        <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or phone..." className="px-4 py-2 border rounded-lg text-sm w-64" />
        <select value={methodFilter} onChange={(e) => setMethodFilter(e.target.value)} className="px-3 py-2 border rounded-lg text-sm">
          <option value="">All Methods</option><option value="call">Call</option><option value="whatsapp">WhatsApp</option><option value="concierge">Concierge</option>
        </select>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-3 py-2 border rounded-lg text-sm">
          <option value="">All Status</option><option value="new">New</option><option value="in_progress">In Progress</option><option value="closed">Closed</option>
        </select>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <DataTable columns={columns} data={data?.results || []} totalCount={data?.count || 0} loading={isLoading} onRowClick={handleSelectLead} />
        </div>
        <div className="bg-white rounded-xl border p-5">
          {selectedLead ? (
            <div className="space-y-3">
              <h3 className="font-semibold">Lead Details</h3>
              <div className="text-sm space-y-2">
                <p><span className="text-gray-500">Name:</span> {selectedLead.user_name || 'N/A'}</p>
                <p><span className="text-gray-500">Phone:</span> {selectedLead.user_phone}</p>
                {selectedLead.user_email && <p><span className="text-gray-500">Email:</span> {selectedLead.user_email}</p>}
                <p><span className="text-gray-500">Listing:</span> {selectedLead.venue_title || selectedLead.vendor_title}</p>
                <p><span className="text-gray-500">Method:</span> {METHOD_LABELS[selectedLead.method]}</p>
                {selectedLead.requirements && (
                  <div><p className="text-gray-500">Requirements:</p><p className="mt-1 p-2 bg-gray-50 rounded">{selectedLead.requirements}</p></div>
                )}
                {selectedLead.event_date && <p><span className="text-gray-500">Event Date:</span> {selectedLead.event_date}</p>}
                {selectedLead.guest_count && <p><span className="text-gray-500">Guests:</span> {selectedLead.guest_count}</p>}
              </div>
              <div className="border-t pt-3 mt-3">
                <label className="block text-sm font-medium mb-1">Status</label>
                <select value={newStatus} onChange={(e) => setNewStatus(e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm mb-3">
                  <option value="new">New</option><option value="in_progress">In Progress</option><option value="closed">Closed</option>
                </select>
                <label className="block text-sm font-medium mb-1">Notes</label>
                <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} className="w-full px-3 py-2 border rounded-lg text-sm mb-3" />
                <button onClick={handleUpdateLead} disabled={saving} className="w-full py-2 bg-gray-900 text-white rounded-lg text-sm disabled:opacity-50">
                  {saving ? 'Saving...' : 'Update Lead'}
                </button>
              </div>
            </div>
          ) : (
            <p className="text-gray-400 text-sm text-center py-8">Select a lead to view details</p>
          )}
        </div>
      </div>
    </div>
  )
}
