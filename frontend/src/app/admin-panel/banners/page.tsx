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

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Banners</h1>
        <button onClick={() => setShowAdd(!showAdd)} className="px-4 py-2 bg-gray-900 text-white rounded-lg text-sm">+ Add Banner</button>
      </div>
      {showAdd && (
        <div className="mb-4 bg-white rounded-xl border p-5 space-y-3">
          <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Banner title" className="w-full px-3 py-2 border rounded-lg text-sm" />
          <input type="url" value={link} onChange={(e) => setLink(e.target.value)} placeholder="Link URL (optional)" className="w-full px-3 py-2 border rounded-lg text-sm" />
          <div><input ref={fileRef} type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] || null)} className="text-sm" /></div>
          <button onClick={handleAdd} disabled={loading || !title || !file} className="px-4 py-2 bg-gray-900 text-white rounded-lg text-sm disabled:opacity-50">
            {loading ? 'Uploading...' : 'Add Banner'}
          </button>
        </div>
      )}
      {isLoading ? <p className="text-gray-500 py-8 text-center">Loading...</p> : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {banners?.map((banner: AdminBanner) => (
            <div key={banner.id} className="bg-white rounded-xl border overflow-hidden">
              <div className="relative aspect-[3/1] bg-gray-100">
                <Image src={banner.image} alt={banner.title} fill unoptimized className="object-cover" />
              </div>
              <div className="p-4 flex items-center justify-between">
                <div>
                  <p className="font-medium text-sm">{banner.title}</p>
                  {banner.link && <p className="text-xs text-gray-500 truncate max-w-[200px]">{banner.link}</p>}
                </div>
                <div className="flex gap-2">
                  <button onClick={() => handleToggle(banner)} className={`text-xs px-2 py-1 rounded ${banner.is_active ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                    {banner.is_active ? 'Active' : 'Inactive'}
                  </button>
                  <button onClick={() => handleDelete(banner.id)} className="text-xs text-red-600 hover:underline">Delete</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
