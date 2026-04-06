'use client'

import { useState } from 'react'
import useSWR, { mutate } from 'swr'
import { adminService } from '@/services/api/admin-service'
import type { AdminCity } from '@/types/admin'

export default function AdminCitiesPage() {
  const [showAdd, setShowAdd] = useState(false)
  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [loading, setLoading] = useState(false)

  const swrKey = 'admin-cities'
  const { data: cities, isLoading } = useSWR(swrKey, () => adminService.listCities().then((r) => r.data.results))

  const handleAdd = async () => {
    if (!name.trim()) return
    setLoading(true)
    try {
      const citySlug = slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
      await adminService.createCity({ name, slug: citySlug })
      mutate(swrKey); setName(''); setSlug(''); setShowAdd(false)
    } catch {}
    setLoading(false)
  }

  const handleToggle = async (city: AdminCity) => {
    try { await adminService.updateCity(city.slug, { is_active: !city.is_active }); mutate(swrKey) } catch {}
  }

  const handleDelete = async (citySlug: string) => {
    if (!confirm('Delete this city?')) return
    try { await adminService.deleteCity(citySlug); mutate(swrKey) } catch {}
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Cities</h1>
        <button onClick={() => setShowAdd(!showAdd)} className="px-4 py-2 bg-gray-900 text-white rounded-lg text-sm">+ Add City</button>
      </div>
      {showAdd && (
        <div className="mb-4 bg-white rounded-xl border p-4 flex gap-3 items-end">
          <div className="flex-1">
            <label className="block text-xs text-gray-500 mb-1">Name</label>
            <input type="text" value={name} onChange={(e) => { setName(e.target.value); setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-')) }}
              className="w-full px-3 py-2 border rounded-lg text-sm" placeholder="City name" />
          </div>
          <div className="flex-1">
            <label className="block text-xs text-gray-500 mb-1">Slug</label>
            <input type="text" value={slug} onChange={(e) => setSlug(e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm" />
          </div>
          <button onClick={handleAdd} disabled={loading} className="px-4 py-2 bg-gray-900 text-white rounded-lg text-sm">Add</button>
        </div>
      )}
      {isLoading ? <p className="text-gray-500 py-8 text-center">Loading...</p> : (
        <div className="bg-white rounded-xl border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Name</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Slug</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Status</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Order</th>
                <th className="text-right px-4 py-3 font-medium text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {cities?.map((city: AdminCity) => (
                <tr key={city.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{city.name}</td>
                  <td className="px-4 py-3 text-gray-500">{city.slug}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs ${city.is_active ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-500'}`}>{city.is_active ? 'Active' : 'Inactive'}</span>
                  </td>
                  <td className="px-4 py-3 text-gray-500">{city.order}</td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => handleToggle(city)} className="text-xs text-blue-600 hover:underline mr-3">{city.is_active ? 'Deactivate' : 'Activate'}</button>
                    <button onClick={() => handleDelete(city.slug)} className="text-xs text-red-600 hover:underline">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
