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
            Content Structure
          </p>
          <h1 className="font-headline text-4xl text-[var(--color-on-surface)]">
            Categories
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--color-on-surface-variant)' }}>
            Manage the taxonomy for venue and vendor listings.
          </p>
        </div>
        <button
          onClick={() => setShowAdd(!showAdd)}
          className="btn-gold flex items-center gap-2 px-5 py-2.5 rounded-sm text-xs tracking-widest uppercase mt-1"
        >
          <span className="material-symbols-outlined text-[16px]">add</span>
          Add Category
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-0 rounded-sm overflow-hidden w-fit"
        style={{ border: '1.5px solid var(--color-outline-variant)' }}>
        <button
          onClick={() => setTypeFilter('venue')}
          className="px-6 py-2.5 text-xs uppercase tracking-widest font-medium transition-all flex items-center gap-2"
          style={typeFilter === 'venue' ? {
            background: 'var(--color-primary)',
            color: 'white',
          } : {
            background: 'white',
            color: 'var(--color-on-surface-variant)',
          }}
        >
          <span className="material-symbols-outlined text-[16px]">location_city</span>
          Venue Categories
        </button>
        <button
          onClick={() => setTypeFilter('vendor')}
          className="px-6 py-2.5 text-xs uppercase tracking-widest font-medium transition-all flex items-center gap-2"
          style={typeFilter === 'vendor' ? {
            background: 'var(--color-primary)',
            color: 'white',
          } : {
            background: 'white',
            color: 'var(--color-on-surface-variant)',
            borderLeft: '1.5px solid var(--color-outline-variant)',
          }}
        >
          <span className="material-symbols-outlined text-[16px]">storefront</span>
          Vendor Categories
        </button>
      </div>

      {/* Add Category Form */}
      {showAdd && (
        <div className="p-6 rounded-sm space-y-4"
          style={{ background: 'white', border: '1px solid var(--color-outline-variant)', boxShadow: 'var(--shadow-card)' }}>
          <h3 className="font-headline text-lg text-[var(--color-on-surface)]">New Category</h3>
          <div className="flex gap-4 items-end">
            <div className="flex-1">
              <label className="block text-[11px] uppercase tracking-widest mb-2"
                style={{ color: 'var(--color-on-surface-variant)' }}>
                Category Name
              </label>
              <input
                type="text"
                value={newName}
                onChange={(e) => { setNewName(e.target.value); setNewSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-')) }}
                className="w-full px-4 py-2.5 rounded-sm text-sm focus:outline-none input-editorial"
                style={inputStyle}
                placeholder="e.g., Wedding Venues"
              />
            </div>
            <div className="flex-1">
              <label className="block text-[11px] uppercase tracking-widest mb-2"
                style={{ color: 'var(--color-on-surface-variant)' }}>
                Slug
              </label>
              <input
                type="text"
                value={newSlug}
                onChange={(e) => setNewSlug(e.target.value)}
                className="w-full px-4 py-2.5 rounded-sm text-sm focus:outline-none input-editorial"
                style={inputStyle}
              />
            </div>
            <button
              onClick={handleAddCategory}
              disabled={loading}
              className="btn-gold px-6 py-2.5 rounded-sm text-xs tracking-widest uppercase whitespace-nowrap disabled:opacity-50"
            >
              {loading ? 'Adding...' : 'Add'}
            </button>
          </div>
        </div>
      )}

      {/* Categories List */}
      {isLoading ? (
        <div className="flex items-center gap-3 py-12 justify-center" style={{ color: 'var(--color-on-surface-variant)' }}>
          <span className="material-symbols-outlined text-[20px]">progress_activity</span>
          <span className="text-sm">Loading categories...</span>
        </div>
      ) : (
        <div className="space-y-3">
          {categories?.map((cat: AdminCategory) => (
            <div key={cat.id} className="rounded-sm overflow-hidden"
              style={{ background: 'white', border: '1px solid var(--color-outline-variant)', boxShadow: 'var(--shadow-soft)' }}>
              {/* Category Header */}
              <div className="flex items-center justify-between px-6 py-4"
                style={{ background: 'var(--color-surface-container-low)', borderBottom: cat.subcategories.length > 0 || addSubFor === cat.id ? '1px solid var(--color-outline-variant)' : 'none' }}>
                <div className="flex items-center gap-4">
                  <span className="font-headline text-lg text-[var(--color-on-surface)]">{cat.name}</span>
                  <span className="text-xs font-mono" style={{ color: 'var(--color-outline)' }}>/{cat.slug}</span>
                  <span className={`px-2.5 py-0.5 rounded-sm text-xs font-medium uppercase tracking-wide ${cat.is_active ? 'badge-published' : 'badge-draft'}`}>
                    {cat.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => handleToggleActive(cat)}
                    className="text-[11px] uppercase tracking-widest transition-colors"
                    style={{ color: 'var(--color-primary)' }}
                    onMouseEnter={(e) => (e.currentTarget.style.textDecoration = 'underline')}
                    onMouseLeave={(e) => (e.currentTarget.style.textDecoration = 'none')}
                  >
                    {cat.is_active ? 'Deactivate' : 'Activate'}
                  </button>
                  <button
                    onClick={() => setAddSubFor(addSubFor === cat.id ? null : cat.id)}
                    className="text-[11px] uppercase tracking-widest transition-colors flex items-center gap-1"
                    style={{ color: 'var(--color-on-surface-variant)' }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--color-primary)')}
                    onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--color-on-surface-variant)')}
                  >
                    <span className="material-symbols-outlined text-[14px]">add</span>
                    Sub
                  </button>
                  <button
                    onClick={() => handleDeleteCategory(cat.slug)}
                    className="text-[11px] uppercase tracking-widest transition-colors"
                    style={{ color: 'var(--color-error)' }}
                    onMouseEnter={(e) => (e.currentTarget.style.textDecoration = 'underline')}
                    onMouseLeave={(e) => (e.currentTarget.style.textDecoration = 'none')}
                  >
                    Delete
                  </button>
                </div>
              </div>

              {/* Add Sub-category */}
              {addSubFor === cat.id && (
                <div className="px-6 py-4 flex gap-4 items-end"
                  style={{ background: 'rgba(119,90,25,0.04)', borderBottom: '1px solid var(--color-outline-variant)' }}>
                  <input
                    type="text"
                    value={subName}
                    onChange={(e) => { setSubName(e.target.value); setSubSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-')) }}
                    placeholder="Sub-category name"
                    className="flex-1 px-4 py-2 rounded-sm text-sm focus:outline-none input-editorial"
                    style={inputStyle}
                  />
                  <input
                    type="text"
                    value={subSlug}
                    onChange={(e) => setSubSlug(e.target.value)}
                    placeholder="slug"
                    className="flex-1 px-4 py-2 rounded-sm text-sm focus:outline-none input-editorial"
                    style={inputStyle}
                  />
                  <button
                    onClick={() => handleAddSubCategory(cat.id)}
                    disabled={loading}
                    className="btn-gold px-5 py-2 rounded-sm text-xs tracking-widest uppercase disabled:opacity-50"
                  >
                    Add
                  </button>
                </div>
              )}

              {/* Sub-categories */}
              {cat.subcategories.length > 0 && (
                <div className="divide-y" style={{ borderColor: 'var(--color-outline-variant)' }}>
                  {cat.subcategories.map((sub: AdminSubCategory) => (
                    <div key={sub.id} className="flex items-center justify-between px-6 py-3 pl-12">
                      <div className="flex items-center gap-3">
                        <span className="material-symbols-outlined text-[14px]" style={{ color: 'var(--color-outline)' }}>
                          subdirectory_arrow_right
                        </span>
                        <span className="text-sm text-[var(--color-on-surface)]">{sub.name}</span>
                        <span className="text-xs font-mono" style={{ color: 'var(--color-outline)' }}>/{sub.slug}</span>
                      </div>
                      <button
                        onClick={() => handleDeleteSubCategory(sub.id)}
                        className="text-[11px] uppercase tracking-widest transition-colors"
                        style={{ color: 'var(--color-error)' }}
                        onMouseEnter={(e) => (e.currentTarget.style.textDecoration = 'underline')}
                        onMouseLeave={(e) => (e.currentTarget.style.textDecoration = 'none')}
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}

          {categories?.length === 0 && (
            <div className="py-16 text-center rounded-sm"
              style={{ background: 'var(--color-surface-container-low)', border: '1px dashed var(--color-outline-variant)' }}>
              <span className="material-symbols-outlined text-4xl block mb-3" style={{ color: 'var(--color-outline)' }}>
                category
              </span>
              <p className="text-sm" style={{ color: 'var(--color-on-surface-variant)' }}>
                No categories yet. Add your first category above.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
