'use client'

import { useState } from 'react'
import useSWR, { mutate } from 'swr'
import { adminService } from '@/services/api/admin-service'
import type { AdminCategory, AdminSubCategory } from '@/types/admin'

export default function AdminCategoriesPage() {
  const [typeFilter, setTypeFilter] = useState<'venue' | 'vendor'>('venue')
  const [showAdd, setShowAdd] = useState(false)
  const [newName, setNewName] = useState('')
  const [newSlug, setNewSlug] = useState('')
  const [addSubFor, setAddSubFor] = useState<number | null>(null)
  const [subName, setSubName] = useState('')
  const [subSlug, setSubSlug] = useState('')
  const [loading, setLoading] = useState(false)

  const swrKey = ['admin-categories', typeFilter]
  const { data: categories, isLoading } = useSWR(swrKey, () => adminService.listCategories(typeFilter).then((r) => r.data.results))

  const handleAddCategory = async () => {
    if (!newName.trim()) return
    setLoading(true)
    try {
      const slug = newSlug || newName.toLowerCase().replace(/[^a-z0-9]+/g, '-')
      await adminService.createCategory({ name: newName, slug, type: typeFilter })
      mutate(swrKey); setNewName(''); setNewSlug(''); setShowAdd(false)
    } catch {}
    setLoading(false)
  }

  const handleAddSubCategory = async (categoryId: number) => {
    if (!subName.trim()) return
    setLoading(true)
    try {
      const slug = subSlug || subName.toLowerCase().replace(/[^a-z0-9]+/g, '-')
      await adminService.createSubCategory({ category: categoryId, name: subName, slug })
      mutate(swrKey); setSubName(''); setSubSlug(''); setAddSubFor(null)
    } catch {}
    setLoading(false)
  }

  const handleDeleteCategory = async (slug: string) => {
    if (!confirm('Delete this category?')) return
    try { await adminService.deleteCategory(slug); mutate(swrKey) } catch {}
  }

  const handleDeleteSubCategory = async (id: number) => {
    if (!confirm('Delete this subcategory?')) return
    try { await adminService.deleteSubCategory(id); mutate(swrKey) } catch {}
  }

  const handleToggleActive = async (cat: AdminCategory) => {
    try { await adminService.updateCategory(cat.slug, { is_active: !cat.is_active }); mutate(swrKey) } catch {}
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Categories</h1>
        <button onClick={() => setShowAdd(!showAdd)} className="px-4 py-2 bg-gray-900 text-white rounded-lg text-sm">+ Add Category</button>
      </div>
      <div className="flex gap-1 mb-4 bg-gray-100 rounded-lg p-1 w-fit">
        <button onClick={() => setTypeFilter('venue')} className={`px-4 py-1.5 rounded-md text-sm transition ${typeFilter === 'venue' ? 'bg-white shadow-sm font-medium' : 'text-gray-600'}`}>Venue</button>
        <button onClick={() => setTypeFilter('vendor')} className={`px-4 py-1.5 rounded-md text-sm transition ${typeFilter === 'vendor' ? 'bg-white shadow-sm font-medium' : 'text-gray-600'}`}>Vendor</button>
      </div>
      {showAdd && (
        <div className="mb-4 bg-white rounded-xl border p-4 flex gap-3 items-end">
          <div className="flex-1">
            <label className="block text-xs text-gray-500 mb-1">Name</label>
            <input type="text" value={newName} onChange={(e) => { setNewName(e.target.value); setNewSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-')) }} className="w-full px-3 py-2 border rounded-lg text-sm" placeholder="Category name" />
          </div>
          <div className="flex-1">
            <label className="block text-xs text-gray-500 mb-1">Slug</label>
            <input type="text" value={newSlug} onChange={(e) => setNewSlug(e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm" />
          </div>
          <button onClick={handleAddCategory} disabled={loading} className="px-4 py-2 bg-gray-900 text-white rounded-lg text-sm whitespace-nowrap">Add</button>
        </div>
      )}
      {isLoading ? <p className="text-gray-500 py-8 text-center">Loading...</p> : (
        <div className="space-y-3">
          {categories?.map((cat: AdminCategory) => (
            <div key={cat.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 bg-gray-50">
                <div className="flex items-center gap-3">
                  <span className="font-medium">{cat.name}</span>
                  <span className="text-xs text-gray-400">/{cat.slug}</span>
                  <span className={`px-2 py-0.5 rounded-full text-xs ${cat.is_active ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-500'}`}>{cat.is_active ? 'Active' : 'Inactive'}</span>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => handleToggleActive(cat)} className="text-xs text-blue-600 hover:underline">{cat.is_active ? 'Deactivate' : 'Activate'}</button>
                  <button onClick={() => setAddSubFor(addSubFor === cat.id ? null : cat.id)} className="text-xs text-gray-600 hover:underline">+ Sub</button>
                  <button onClick={() => handleDeleteCategory(cat.slug)} className="text-xs text-red-600 hover:underline">Delete</button>
                </div>
              </div>
              {addSubFor === cat.id && (
                <div className="px-4 py-3 bg-blue-50 flex gap-3 items-end">
                  <input type="text" value={subName} onChange={(e) => { setSubName(e.target.value); setSubSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-')) }} placeholder="Sub-category name" className="flex-1 px-3 py-1.5 border rounded text-sm" />
                  <input type="text" value={subSlug} onChange={(e) => setSubSlug(e.target.value)} placeholder="slug" className="flex-1 px-3 py-1.5 border rounded text-sm" />
                  <button onClick={() => handleAddSubCategory(cat.id)} disabled={loading} className="px-3 py-1.5 bg-gray-900 text-white rounded text-sm">Add</button>
                </div>
              )}
              {cat.subcategories.length > 0 && (
                <div className="divide-y divide-gray-100">
                  {cat.subcategories.map((sub: AdminSubCategory) => (
                    <div key={sub.id} className="flex items-center justify-between px-4 py-2 pl-8">
                      <div className="flex items-center gap-2"><span className="text-sm">{sub.name}</span><span className="text-xs text-gray-400">/{sub.slug}</span></div>
                      <button onClick={() => handleDeleteSubCategory(sub.id)} className="text-xs text-red-600 hover:underline">Delete</button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
