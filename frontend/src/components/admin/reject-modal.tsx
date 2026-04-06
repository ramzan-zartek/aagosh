'use client'

import { useState } from 'react'

interface RejectModalProps {
  isOpen: boolean
  title: string
  onReject: (reason: string) => void
  onCancel: () => void
  loading?: boolean
}

export function RejectModal({ isOpen, title, onReject, onCancel, loading }: RejectModalProps) {
  const [reason, setReason] = useState('')
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onCancel} />
      <div className="relative bg-white rounded-xl p-6 w-full max-w-sm mx-4 shadow-xl">
        <h3 className="text-lg font-bold">{title}</h3>
        <textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={3} placeholder="Reason for rejection..." required
          className="w-full mt-3 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-400" />
        <div className="flex justify-end gap-3 mt-4">
          <button onClick={onCancel} className="px-4 py-2 border border-gray-300 rounded-lg text-sm">Cancel</button>
          <button onClick={() => { if (reason.trim()) onReject(reason) }} disabled={loading || !reason.trim()}
            className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm hover:bg-red-700 disabled:opacity-50 transition">
            {loading ? '...' : 'Reject'}
          </button>
        </div>
      </div>
    </div>
  )
}
