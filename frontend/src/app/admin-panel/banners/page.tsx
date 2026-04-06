'use client'

import { useState, useRef } from 'react'
import Image from 'next/image'
import useSWR, { mutate } from 'swr'
import { adminService } from '@/services/api/admin-service'
import type { AdminBanner } from '@/types/admin'

export default function AdminBannersPage() {
  const [showAdd, setShowAdd] = useState(false)
  const [title, setTitle] = useState('')
  const [link, setLink] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const swrKey = 'admin-banners'
  const { data: banners, isLoading } = useSWR(swrKey, () => adminService.listBanners().then((r) => r.data.results))

  const handleAdd = async () => {
    if (!title || !file) return
    setLoading(true)
    try {
      const formData = new FormData()
      formData.append('title', title)
      formData.append('link', link)
      formData.append('image', file)
      formData.append('order', String(banners?.length || 0))
      await adminService.createBanner(formData)
      mutate(swrKey); setTitle(''); setLink(''); setFile(null); setShowAdd(false)
    } catch {}
    setLoading(false)
  }

  const handleToggle = async (banner: AdminBanner) => {
    try { await adminService.updateBanner(banner.id, { is_active: !banner.is_active }); mutate(swrKey) } catch {}
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this banner?')) return
    try { await adminService.deleteBanner(id); mutate(swrKey) } catch {}
  }

  const inputStyle = {
    background: 'var(--color-surface-container-low)',
    border: '1.5px solid var(--color-outline-variant)',
    color: 'var(--color-on-surface)',
  }

  return (
    <div className="p-8 space-y-8 max-w-5xl">
      {/* Page Header */}
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[10px] uppercase tracking-[0.25em] mb-2" style={{ color: 'var(--color-primary)' }}>
            Visual Merchandising
          </p>
          <h1 className="font-headline text-4xl text-[var(--color-on-surface)]">
            Banners
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--color-on-surface-variant)' }}>
            Manage promotional banners displayed across the platform.
          </p>
        </div>
        <button
          onClick={() => setShowAdd(!showAdd)}
          className="btn-gold flex items-center gap-2 px-5 py-2.5 rounded-sm text-xs tracking-widest uppercase mt-1"
        >
          <span className="material-symbols-outlined text-[16px]">add</span>
          Add Banner
        </button>
      </div>

      {/* Add Banner Form */}
      {showAdd && (
        <div className="p-6 rounded-sm space-y-5"
          style={{ background: 'white', border: '1px solid var(--color-outline-variant)', boxShadow: 'var(--shadow-card)' }}>
          <h3 className="font-headline text-xl text-[var(--color-on-surface)]">New Banner</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] uppercase tracking-widest mb-2"
                style={{ color: 'var(--color-on-surface-variant)' }}>
                Banner Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Summer Collection"
                className="w-full px-4 py-2.5 rounded-sm text-sm focus:outline-none input-editorial"
                style={inputStyle}
              />
            </div>
            <div>
              <label className="block text-[11px] uppercase tracking-widest mb-2"
                style={{ color: 'var(--color-on-surface-variant)' }}>
                Link URL (optional)
              </label>
              <input
                type="url"
                value={link}
                onChange={(e) => setLink(e.target.value)}
                placeholder="https://..."
                className="w-full px-4 py-2.5 rounded-sm text-sm focus:outline-none input-editorial"
                style={inputStyle}
              />
            </div>
          </div>

          {/* File Upload */}
          <div>
            <label className="block text-[11px] uppercase tracking-widest mb-2"
              style={{ color: 'var(--color-on-surface-variant)' }}>
              Banner Image
            </label>
            <div
              className="relative flex items-center gap-4 px-4 py-3 rounded-sm cursor-pointer"
              style={{ background: 'var(--color-surface-container-low)', border: '1.5px dashed var(--color-outline-variant)' }}
              onClick={() => fileRef.current?.click()}
            >
              <span className="material-symbols-outlined text-[20px]" style={{ color: 'var(--color-outline)' }}>
                upload_file
              </span>
              <span className="text-sm" style={{ color: file ? 'var(--color-on-surface)' : 'var(--color-outline)' }}>
                {file ? file.name : 'Click to select an image...'}
              </span>
              <input ref={fileRef} type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] || null)} className="hidden" />
            </div>
          </div>

          <div className="flex gap-4 pt-2">
            <button
              onClick={handleAdd}
              disabled={loading || !title || !file}
              className="btn-gold px-6 py-2.5 rounded-sm text-xs tracking-widest uppercase disabled:opacity-50"
            >
              {loading ? 'Uploading...' : 'Upload Banner'}
            </button>
            <button
              onClick={() => setShowAdd(false)}
              className="btn-ghost px-6 py-2.5 rounded-sm text-xs tracking-widest uppercase"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Banners Grid */}
      {isLoading ? (
        <div className="flex items-center gap-3 py-12 justify-center" style={{ color: 'var(--color-on-surface-variant)' }}>
          <span className="material-symbols-outlined text-[20px]">progress_activity</span>
          <span className="text-sm">Loading banners...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {banners?.map((banner: AdminBanner) => (
            <div key={banner.id} className="rounded-sm overflow-hidden"
              style={{ background: 'white', border: '1px solid var(--color-outline-variant)', boxShadow: 'var(--shadow-card)' }}>
              {/* Banner Image */}
              <div className="relative aspect-[3/1]" style={{ background: 'var(--color-surface-container-low)' }}>
                <Image src={banner.image} alt={banner.title} fill unoptimized className="object-cover" />
                {/* Status overlay */}
                {!banner.is_active && (
                  <div className="absolute inset-0 flex items-center justify-center"
                    style={{ background: 'rgba(0,0,0,0.4)' }}>
                    <span className="text-[11px] uppercase tracking-widest text-white px-3 py-1.5 rounded-sm"
                      style={{ background: 'rgba(0,0,0,0.5)' }}>
                      Inactive
                    </span>
                  </div>
                )}
              </div>

              {/* Banner Info */}
              <div className="px-5 py-4 flex items-center justify-between">
                <div>
                  <p className="font-medium text-sm text-[var(--color-on-surface)]">{banner.title}</p>
                  {banner.link && (
                    <p className="text-[11px] mt-0.5 truncate max-w-[200px]" style={{ color: 'var(--color-on-surface-variant)' }}>
                      {banner.link}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => handleToggle(banner)}
                    className={`px-3 py-1.5 rounded-sm text-[11px] uppercase tracking-wide font-medium transition-all ${
                      banner.is_active ? 'badge-published' : 'badge-draft'
                    }`}
                  >
                    {banner.is_active ? 'Active' : 'Inactive'}
                  </button>
                  <button
                    onClick={() => handleDelete(banner.id)}
                    className="text-[11px] uppercase tracking-widest transition-colors"
                    style={{ color: 'var(--color-error)' }}
                    onMouseEnter={(e) => (e.currentTarget.style.textDecoration = 'underline')}
                    onMouseLeave={(e) => (e.currentTarget.style.textDecoration = 'none')}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}

          {banners?.length === 0 && (
            <div className="col-span-2 py-16 text-center rounded-sm"
              style={{ background: 'var(--color-surface-container-low)', border: '1px dashed var(--color-outline-variant)' }}>
              <span className="material-symbols-outlined text-4xl block mb-3" style={{ color: 'var(--color-outline)' }}>
                image
              </span>
              <p className="text-sm" style={{ color: 'var(--color-on-surface-variant)' }}>
                No banners yet. Add your first banner above.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
