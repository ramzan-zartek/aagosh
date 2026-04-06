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

const LABEL_CLASS = 'block text-[10px] uppercase tracking-widest text-stone-500 mb-2 font-bold'
const INPUT_CLASS = 'input-editorial w-full bg-transparent border-0 border-b-2 py-2 px-0 text-[var(--color-on-surface)] placeholder:text-stone-300 focus:ring-0 focus:outline-none'
const SELECT_CLASS = 'input-editorial w-full bg-transparent border-0 border-b-2 py-2 px-0 text-[var(--color-on-surface)] focus:ring-0 focus:outline-none'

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
    <form onSubmit={handleSubmit} className="space-y-16">
      {error && (
        <div className="p-4 bg-[var(--color-error)]/8 border border-[var(--color-error)]/20 rounded-sm text-sm text-[var(--color-error)]">
          {error}
        </div>
      )}

      {/* Basic Info */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        <div className="md:col-span-4">
          <h3 className="font-headline text-xl text-[var(--color-on-surface)] mb-2">Basic Info</h3>
          <p className="text-sm text-[var(--color-on-surface-variant)] leading-relaxed">
            Establish your brand identity with a compelling title and an evocative description.
          </p>
        </div>
        <div className="md:col-span-8 space-y-8">
          <div>
            <label className={LABEL_CLASS}>Listing Title *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              placeholder="e.g. The Imperial Rose Ballroom"
              className={`${INPUT_CLASS} text-xl font-headline placeholder:font-headline`}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
            <div>
              <label className={LABEL_CLASS}>Category *</label>
              <select
                value={category}
                onChange={(e) => { setCategory(Number(e.target.value)); setSubcategory(null) }}
                required
                className={SELECT_CLASS}
              >
                <option value={0}>Select category</option>
                {categories?.map((c: Category) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className={LABEL_CLASS}>Sub-Category</label>
              <select
                value={subcategory || ''}
                onChange={(e) => setSubcategory(e.target.value ? Number(e.target.value) : null)}
                className={SELECT_CLASS}
              >
                <option value="">None</option>
                {selectedCategory?.subcategories.map((sc) => <option key={sc.id} value={sc.id}>{sc.name}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className={LABEL_CLASS}>Listing URL (Slug)</label>
            <div className="flex items-center border-b-2 border-[var(--color-outline-variant)]">
              <span className="text-[var(--color-on-surface-variant)] text-sm pr-1">aagosh.com/listing/</span>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="w-full bg-transparent border-0 focus:ring-0 focus:outline-none py-2 px-0 text-[var(--color-on-surface-variant)] font-medium italic"
              />
            </div>
          </div>

          <div>
            <label className={LABEL_CLASS}>Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              placeholder="Describe the ambiance, heritage, and unique features..."
              className={`${INPUT_CLASS} resize-none`}
            />
          </div>
        </div>
      </div>

      <div className="h-px bg-[var(--color-outline-variant)]/30" />

      {/* Location & Contact */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        <div className="md:col-span-4">
          <h3 className="font-headline text-xl text-[var(--color-on-surface)] mb-2">Location &amp; Contact</h3>
          <p className="text-sm text-[var(--color-on-surface-variant)] leading-relaxed">
            Where can clients find your masterpiece? Ensure all contact channels are active.
          </p>
        </div>
        <div className="md:col-span-8 space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
            <div>
              <label className={LABEL_CLASS}>City *</label>
              <select
                value={city}
                onChange={(e) => setCity(Number(e.target.value))}
                required
                className={SELECT_CLASS}
              >
                <option value={0}>Select city</option>
                {cities?.map((c: City) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className={LABEL_CLASS}>Address</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="12-B, Mall Road"
                className={INPUT_CLASS}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            <div>
              <label className={LABEL_CLASS}>Phone Number</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+92 300 1234567"
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>WhatsApp</label>
              <input
                type="tel"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="+92 300 1234567"
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="concierge@venue.com"
                className={INPUT_CLASS}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="h-px bg-[var(--color-outline-variant)]/30" />

      {/* Venue Specifics */}
      {listingType === 'venue' && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            <div className="md:col-span-4">
              <h3 className="font-headline text-xl text-[var(--color-on-surface)] mb-2">Venue Specifics</h3>
              <p className="text-sm text-[var(--color-on-surface-variant)] leading-relaxed">
                Technical details that help planners orchestrate their perfect event.
              </p>
            </div>
            <div className="md:col-span-8 bg-[var(--color-surface-container-low)] p-8 rounded-xl space-y-10">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                <div>
                  <label className={LABEL_CLASS}>Total Capacity</label>
                  <input
                    type="number"
                    value={capacity}
                    onChange={(e) => setCapacity(e.target.value)}
                    placeholder="500"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Guest Rooms Available</label>
                  <input
                    type="number"
                    value={roomsAvailable}
                    onChange={(e) => setRoomsAvailable(e.target.value)}
                    placeholder="12"
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
              <div>
                <label className={LABEL_CLASS}>Amenities (comma-separated)</label>
                <input
                  type="text"
                  value={amenities}
                  onChange={(e) => setAmenities(e.target.value)}
                  placeholder="e.g. Parking, AC, WiFi, Bridal Suite"
                  className={INPUT_CLASS}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                <div>
                  <label className={LABEL_CLASS}>Min Budget (PKR)</label>
                  <input
                    type="number"
                    value={budgetMin}
                    onChange={(e) => setBudgetMin(e.target.value)}
                    placeholder="250,000"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Max Budget (PKR)</label>
                  <input
                    type="number"
                    value={budgetMax}
                    onChange={(e) => setBudgetMax(e.target.value)}
                    placeholder="1,000,000"
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
            </div>
          </div>
          <div className="h-px bg-[var(--color-outline-variant)]/30" />
        </>
      )}

      {/* Services (vendor-only) */}
      {listingType === 'vendor' && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            <div className="md:col-span-4">
              <h3 className="font-headline text-xl text-[var(--color-on-surface)] mb-2">Service Details</h3>
              <p className="text-sm text-[var(--color-on-surface-variant)] leading-relaxed">
                Describe the services you offer to help clients understand your offerings.
              </p>
            </div>
            <div className="md:col-span-8 bg-[var(--color-surface-container-low)] p-8 rounded-xl space-y-8">
              <div>
                <label className={LABEL_CLASS}>Services Offered (comma-separated)</label>
                <input
                  type="text"
                  value={servicesOffered}
                  onChange={(e) => setServicesOffered(e.target.value)}
                  placeholder="e.g. Wedding Photography, Pre-wedding Shoot"
                  className={INPUT_CLASS}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                <div>
                  <label className={LABEL_CLASS}>Min Budget (PKR)</label>
                  <input
                    type="number"
                    value={budgetMin}
                    onChange={(e) => setBudgetMin(e.target.value)}
                    placeholder="250,000"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Max Budget (PKR)</label>
                  <input
                    type="number"
                    value={budgetMax}
                    onChange={(e) => setBudgetMax(e.target.value)}
                    placeholder="1,000,000"
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
            </div>
          </div>
          <div className="h-px bg-[var(--color-outline-variant)]/30" />
        </>
      )}

      {/* Form Actions */}
      <div className="flex flex-col sm:flex-row gap-4 justify-end pt-4 pb-12">
        <button
          type="button"
          onClick={() => router.back()}
          className="px-10 py-4 text-[var(--color-on-surface-variant)] font-bold text-[10px] uppercase tracking-[0.2em] hover:text-[var(--color-on-surface)] transition-colors"
        >
          Save as Draft
        </button>
        <button
          type="submit"
          disabled={loading}
          className="btn-gold px-12 py-4 rounded-sm text-[10px] uppercase tracking-[0.2em] shadow-xl disabled:opacity-50"
        >
          {loading ? 'Saving...' : (initialData?.id ? 'UPDATE LISTING' : 'PUBLISH LISTING')}
        </button>
      </div>
    </form>
  )
}
