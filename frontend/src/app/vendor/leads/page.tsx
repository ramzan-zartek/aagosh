'use client'

import { useState } from 'react'
import useSWR from 'swr'
import { vendorLeadService } from '@/services/api/vendor-lead-service'
import type { VendorLeadItem, VendorLeadDetail } from '@/types/vendor-portal'

const METHOD_LABELS: Record<string, string> = { call: '📞 Call', whatsapp: '💬 WhatsApp', concierge: '🎯 Concierge' }
const STATUS_STYLES: Record<string, string> = { new: 'bg-blue-50 text-blue-700', in_progress: 'bg-yellow-50 text-yellow-700', closed: 'bg-gray-100 text-gray-600' }

export default function VendorLeadsPage() {
  const [selectedId, setSelectedId] = useState<number | null>(null)

  const { data, isLoading } = useSWR('vendor-leads-list', () =>
    vendorLeadService.list().then((r) => r.data)
  )
  const { data: selectedLead } = useSWR(
    selectedId ? `vendor-lead-${selectedId}` : null,
    () => vendorLeadService.get(selectedId!).then((r) => r.data)
  )

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Lead Inbox</h1>
      {isLoading ? (
        <p className="text-gray-500 py-8 text-center">Loading...</p>
      ) : !data?.results?.length ? (
        <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
          <p className="text-gray-500">No leads yet</p>
          <p className="text-sm text-gray-400 mt-1">Leads will appear here when users enquire about your listings</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Contact</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Listing</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Method</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Status</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {data.results.map((lead: VendorLeadItem) => (
                  <tr key={lead.id} onClick={() => setSelectedId(lead.id)}
                    className={`hover:bg-gray-50 cursor-pointer ${selectedId === lead.id ? 'bg-blue-50' : ''}`}>
                    <td className="px-4 py-3">
                      <p className="font-medium">{lead.user_name || 'Unknown'}</p>
                      <p className="text-xs text-gray-500">{lead.user_phone}</p>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{lead.venue_title || lead.vendor_title}</td>
                    <td className="px-4 py-3">{METHOD_LABELS[lead.method] || lead.method}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_STYLES[lead.status] || ''}`}>
                        {lead.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-500 text-xs">{new Date(lead.created_at).toLocaleDateString('en-IN')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            {selectedLead ? (
              <div className="space-y-3">
                <h3 className="font-semibold">Lead Details</h3>
                <div className="text-sm space-y-2">
                  <p><span className="text-gray-500">Name:</span> {selectedLead.user_name || 'N/A'}</p>
                  <p><span className="text-gray-500">Phone:</span> {selectedLead.user_phone || 'N/A'}</p>
                  {selectedLead.user_email && <p><span className="text-gray-500">Email:</span> {selectedLead.user_email}</p>}
                  <p><span className="text-gray-500">Listing:</span> {selectedLead.venue_title || selectedLead.vendor_title}</p>
                  <p><span className="text-gray-500">Method:</span> {METHOD_LABELS[selectedLead.method]}</p>
                  <p><span className="text-gray-500">Date:</span> {new Date(selectedLead.created_at).toLocaleString('en-IN')}</p>
                  {selectedLead.requirements && (
                    <div>
                      <p className="text-gray-500">Requirements:</p>
                      <p className="mt-1 p-2 bg-gray-50 rounded text-gray-700">{selectedLead.requirements}</p>
                    </div>
                  )}
                  {selectedLead.event_date && <p><span className="text-gray-500">Event Date:</span> {selectedLead.event_date}</p>}
                  {selectedLead.guest_count && <p><span className="text-gray-500">Guests:</span> {selectedLead.guest_count}</p>}
                </div>
              </div>
            ) : (
              <p className="text-gray-400 text-sm text-center py-8">Select a lead to view details</p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
