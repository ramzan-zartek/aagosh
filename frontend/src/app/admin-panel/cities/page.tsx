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

  const inputStyle = {
    background: 'var(--color-surface-container-low)',
    border: '1.5px solid var(--color-outline-variant)',
    color: 'var(--color-on-surface)',
  }

  return (
    <div className="p-8 space-y-8 max-w-4xl">
      {/* Page Header */}
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[10px] uppercase tracking-[0.25em] mb-2" style={{ color: 'var(--color-primary)' }}>
            Geographic Coverage
          </p>
          <h1 className="font-headline text-4xl text-[var(--color-on-surface)]">
            Cities
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--color-on-surface-variant)' }}>
            Manage cities where the platform operates.
          </p>
        </div>
        <button
          onClick={() => setShowAdd(!showAdd)}
          className="btn-gold flex items-center gap-2 px-5 py-2.5 rounded-sm text-xs tracking-widest uppercase mt-1"
        >
          <span className="material-symbols-outlined text-[16px]">add</span>
          Add City
        </button>
      </div>

      {/* Add City Form */}
      {showAdd && (
        <div className="p-6 rounded-sm"
          style={{ background: 'white', border: '1px solid var(--color-outline-variant)', boxShadow: 'var(--shadow-card)' }}>
          <h3 className="font-headline text-xl text-[var(--color-on-surface)] mb-5">New City</h3>
          <div className="flex gap-4 items-end">
            <div className="flex-1">
              <label className="block text-[11px] uppercase tracking-widest mb-2"
                style={{ color: 'var(--color-on-surface-variant)' }}>
                City Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => { setName(e.target.value); setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-')) }}
                className="w-full px-4 py-2.5 rounded-sm text-sm focus:outline-none input-editorial"
                style={inputStyle}
                placeholder="e.g., Mumbai"
              />
            </div>
            <div className="flex-1">
              <label className="block text-[11px] uppercase tracking-widest mb-2"
                style={{ color: 'var(--color-on-surface-variant)' }}>
                Slug
              </label>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="w-full px-4 py-2.5 rounded-sm text-sm focus:outline-none input-editorial"
                style={inputStyle}
              />
            </div>
            <button
              onClick={handleAdd}
              disabled={loading}
              className="btn-gold px-6 py-2.5 rounded-sm text-xs tracking-widest uppercase whitespace-nowrap disabled:opacity-50"
            >
              {loading ? 'Adding...' : 'Add City'}
            </button>
          </div>
        </div>
      )}

      {/* Cities Table */}
      {isLoading ? (
        <div className="flex items-center gap-3 py-12 justify-center" style={{ color: 'var(--color-on-surface-variant)' }}>
          <span className="material-symbols-outlined text-[20px]">progress_activity</span>
          <span className="text-sm">Loading cities...</span>
        </div>
      ) : (
        <div className="rounded-sm overflow-hidden"
          style={{ background: 'white', border: '1px solid var(--color-outline-variant)', boxShadow: 'var(--shadow-card)' }}>
          {/* Table Header */}
          <div className="grid grid-cols-12 px-6 py-3"
            style={{ background: 'var(--color-surface-container-low)', borderBottom: '1px solid var(--color-outline-variant)' }}>
            {['City Name', 'Slug', 'Status', 'Order', 'Actions'].map((h, i) => (
              <div
                key={h}
                className={`text-[11px] uppercase tracking-widest font-medium ${i === 4 ? 'col-span-2 text-right' : i === 0 ? 'col-span-3' : i === 1 ? 'col-span-3' : 'col-span-2'}`}
                style={{ color: 'var(--color-on-surface-variant)' }}
              >
                {h}
              </div>
            ))}
          </div>

          {/* Table Body */}
          <div className="divide-y" style={{ borderColor: 'var(--color-outline-variant)' }}>
            {cities?.map((city: AdminCity) => (
              <div key={city.id}
                className="grid grid-cols-12 px-6 py-4 transition-colors"
                style={{ background: 'white' }}
                onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--color-surface-container-low)')}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'white')}
              >
                <div className="col-span-3 flex items-center gap-2">
                  <span className="material-symbols-outlined text-[16px]" style={{ color: 'var(--color-outline)' }}>
                    location_on
                  </span>
                  <span className="font-medium text-sm text-[var(--color-on-surface)]">{city.name}</span>
                </div>
                <div className="col-span-3 flex items-center">
                  <span className="text-xs font-mono" style={{ color: 'var(--color-outline)' }}>{city.slug}</span>
                </div>
                <div className="col-span-2 flex items-center">
                  <span className={`px-2.5 py-1 rounded-sm text-xs font-medium uppercase tracking-wide ${
                    city.is_active ? 'badge-published' : 'badge-draft'
                  }`}>
                    {city.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <div className="col-span-2 flex items-center">
                  <span className="text-sm" style={{ color: 'var(--color-on-surface-variant)' }}>{city.order}</span>
                </div>
                <div className="col-span-2 flex items-center justify-end gap-4">
                  <button
                    onClick={() => handleToggle(city)}
                    className="text-[11px] uppercase tracking-widest transition-colors"
                    style={{ color: 'var(--color-primary)' }}
                    onMouseEnter={(e) => (e.currentTarget.style.textDecoration = 'underline')}
                    onMouseLeave={(e) => (e.currentTarget.style.textDecoration = 'none')}
                  >
                    {city.is_active ? 'Deactivate' : 'Activate'}
                  </button>
                  <button
                    onClick={() => handleDelete(city.slug)}
                    className="text-[11px] uppercase tracking-widest transition-colors"
                    style={{ color: 'var(--color-error)' }}
                    onMouseEnter={(e) => (e.currentTarget.style.textDecoration = 'underline')}
                    onMouseLeave={(e) => (e.currentTarget.style.textDecoration = 'none')}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}

            {cities?.length === 0 && (
              <div className="px-6 py-16 text-center">
                <span className="material-symbols-outlined text-4xl block mb-3" style={{ color: 'var(--color-outline)' }}>
                  map
                </span>
                <p className="text-sm" style={{ color: 'var(--color-on-surface-variant)' }}>
                  No cities added yet.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
