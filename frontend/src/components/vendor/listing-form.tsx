'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import useSWR from 'swr'
import { categoryService } from '@/services/api/category-service'
import { cityService } from '@/services/api/city-service'
import type { VendorListingCreate } from '@/types/vendor-portal'
import type { Category, City } from '@/types'

interface ListingFormProps {
  initialData?: Partial<VendorListingCreate> & { id?: number }
  listingType: 'venue' | 'vendor'
  onSubmit: (data: VendorListingCreate) => Promise<void>
  skipRedirect?: boolean
}

export function ListingForm({ initialData, listingType, onSubmit, skipRedirect }: ListingFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const { data: categories } = useSWR(`categories-${listingType}`, () =>
    categoryService.list(listingType).then((r) => r.data.results)
  )
  const { data: cities } = useSWR('cities', () =>
    cityService.list().then((r) => r.data.results)
  )

  const [title, setTitle] = useState(initialData?.title || '')
  const [slug, setSlug] = useState(initialData?.slug || '')
  const [description, setDescription] = useState(initialData?.description || '')
  const [category, setCategory] = useState<number>(initialData?.category || 0)
  const [subcategory, setSubcategory] = useState<number | null>(initialData?.subcategory || null)
  const [city, setCity] = useState<number>(initialData?.city || 0)
  const [address, setAddress] = useState(initialData?.address || '')
  const [phone, setPhone] = useState(initialData?.phone || '')
  const [whatsapp, setWhatsapp] = useState(initialData?.whatsapp || '')
  const [email, setEmail] = useState(initialData?.email || '')
  const [budgetMin, setBudgetMin] = useState(initialData?.budget_min?.toString() || '')
  const [budgetMax, setBudgetMax] = useState(initialData?.budget_max?.toString() || '')
  const [capacity, setCapacity] = useState(initialData?.capacity?.toString() || '')
  const [roomsAvailable, setRoomsAvailable] = useState(initialData?.rooms_available?.toString() || '')
  const [amenities, setAmenities] = useState(initialData?.amenities?.join(', ') || '')
  const [servicesOffered, setServicesOffered] = useState(initialData?.services_offered?.join(', ') || '')

  useEffect(() => {
    if (!initialData?.slug && title) {
      setSlug(title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''))
    }
  }, [title, initialData?.slug])

  const selectedCategory = categories?.find((c: Category) => c.id === category)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title || !category || !city) { setError('Title, category, and city are required'); return }
    setLoading(true)
    setError('')
    try {
      const data: VendorListingCreate = {
        title, slug, description, category, subcategory, city, address, phone, whatsapp, email,
        budget_min: budgetMin ? Number(budgetMin) : null,
        budget_max: budgetMax ? Number(budgetMax) : null,
        ...(listingType === 'venue' && {
          capacity: capacity ? Number(capacity) : null,
          rooms_available: roomsAvailable ? Number(roomsAvailable) : null,
          amenities: amenities ? amenities.split(',').map((s) => s.trim()).filter(Boolean) : [],
        }),
        ...(listingType === 'vendor' && {
          services_offered: servicesOffered ? servicesOffered.split(',').map((s) => s.trim()).filter(Boolean) : [],
        }),
      }
      await onSubmit(data)
      if (!skipRedirect) router.push('/vendor/listings')
    } catch (err) {
      const e = err as { response?: { data?: { detail?: string; slug?: string[] } } }
      setError(e.response?.data?.detail || e.response?.data?.slug?.[0] || 'Failed to save listing')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl space-y-6">
      {error && <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg">{error}</div>}

      <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
        <h3 className="font-semibold">Basic Info</h3>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
          <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} required className="w-full px-3 py-2 border rounded-lg text-sm" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Slug</label>
          <input type="text" value={slug} onChange={(e) => setSlug(e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm bg-gray-50" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4} className="w-full px-3 py-2 border rounded-lg text-sm" />
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
        <h3 className="font-semibold">Category & Location</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
            <select value={category} onChange={(e) => { setCategory(Number(e.target.value)); setSubcategory(null) }} required className="w-full px-3 py-2 border rounded-lg text-sm">
              <option value={0}>Select category</option>
              {categories?.map((c: Category) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Sub-category</label>
            <select value={subcategory || ''} onChange={(e) => setSubcategory(e.target.value ? Number(e.target.value) : null)} className="w-full px-3 py-2 border rounded-lg text-sm">
              <option value="">None</option>
              {selectedCategory?.subcategories.map((sc) => <option key={sc.id} value={sc.id}>{sc.name}</option>)}
            </select>
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">City *</label>
          <select value={city} onChange={(e) => setCity(Number(e.target.value))} required className="w-full px-3 py-2 border rounded-lg text-sm">
            <option value={0}>Select city</option>
            {cities?.map((c: City) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
          <textarea value={address} onChange={(e) => setAddress(e.target.value)} rows={2} className="w-full px-3 py-2 border rounded-lg text-sm" />
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
        <h3 className="font-semibold">Contact Details</h3>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
            <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">WhatsApp</label>
            <input type="tel" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
        <h3 className="font-semibold">Pricing</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Budget Min (₹)</label>
            <input type="number" value={budgetMin} onChange={(e) => setBudgetMin(e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Budget Max (₹)</label>
            <input type="number" value={budgetMax} onChange={(e) => setBudgetMax(e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm" />
          </div>
        </div>
      </div>

      {listingType === 'venue' && (
        <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
          <h3 className="font-semibold">Venue Details</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Capacity</label>
              <input type="number" value={capacity} onChange={(e) => setCapacity(e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Rooms Available</label>
              <input type="number" value={roomsAvailable} onChange={(e) => setRoomsAvailable(e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Amenities (comma-separated)</label>
            <input type="text" value={amenities} onChange={(e) => setAmenities(e.target.value)} placeholder="e.g. Parking, AC, WiFi" className="w-full px-3 py-2 border rounded-lg text-sm" />
          </div>
        </div>
      )}

      {listingType === 'vendor' && (
        <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
          <h3 className="font-semibold">Services</h3>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Services Offered (comma-separated)</label>
            <input type="text" value={servicesOffered} onChange={(e) => setServicesOffered(e.target.value)} placeholder="e.g. Wedding Photography, Pre-wedding Shoot" className="w-full px-3 py-2 border rounded-lg text-sm" />
          </div>
        </div>
      )}

      <div className="flex gap-3">
        <button type="submit" disabled={loading} className="px-6 py-2.5 bg-[var(--color-primary)] text-white rounded-lg hover:bg-[var(--color-primary-light)] disabled:opacity-50 transition font-medium text-sm">
          {loading ? 'Saving...' : (initialData?.id ? 'Update Listing' : 'Create Listing')}
        </button>
        <button type="button" onClick={() => router.back()} className="px-6 py-2.5 border border-gray-300 rounded-lg text-sm hover:bg-gray-50 transition">Cancel</button>
      </div>
    </form>
  )
}
