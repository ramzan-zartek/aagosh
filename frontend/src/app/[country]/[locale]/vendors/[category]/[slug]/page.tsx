import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { vendorService } from '@/services/api/vendor-service'
import { generateListingJsonLd } from '@/utils/seo'
import { ImageGallery } from '@/components/shared/ui/image-gallery'
import { VendorDetailClient } from './client'
import type { VendorListItem } from '@/types'

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  try {
    const { data: vendor } = await vendorService.getBySlug(slug)
    return { title: `${vendor.title} | EZvenues`, description: vendor.description?.slice(0, 160) || `${vendor.title} — ${vendor.city_name}` }
  } catch { return { title: 'Vendor Not Found' } }
}

export default async function VendorDetailPage({ params }: { params: Promise<{ category: string; slug: string }> }) {
  const { category, slug } = await params

  let vendor
  try { const res = await vendorService.getBySlug(slug); vendor = res.data }
  catch { notFound() }

  let related: VendorListItem[] = []
  try {
    const res = await vendorService.list({ category, page: 1 })
    related = res.data.results.filter((v) => v.slug !== slug).slice(0, 6)
  } catch {}

  const jsonLd = generateListingJsonLd(vendor, 'vendor')

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <ImageGallery images={vendor.images} alt={vendor.title} />
            <h1 className="text-2xl font-bold mt-6">{vendor.title}</h1>
            <p className="text-gray-500 mt-1">{vendor.city_name} | {vendor.category_name}</p>
            <div className="flex flex-wrap gap-4 mt-4 text-sm text-gray-600">
              {vendor.budget_min && <span>💰 ₹{Number(vendor.budget_min).toLocaleString('en-IN')}{vendor.budget_max && ` - ₹${Number(vendor.budget_max).toLocaleString('en-IN')}`}</span>}
              {parseFloat(vendor.rating) > 0 && <span className="text-yellow-600">★ {vendor.rating}</span>}
              {vendor.is_verified && <span className="text-green-600 bg-green-50 px-2 py-0.5 rounded-full">Verified</span>}
            </div>
            {vendor.description && (
              <div className="mt-6">
                <h2 className="text-lg font-semibold mb-2">About</h2>
                <p className="text-gray-700 whitespace-pre-line">{vendor.description}</p>
              </div>
            )}
            {vendor.services_offered.length > 0 && (
              <div className="mt-6">
                <h2 className="text-lg font-semibold mb-2">Services Offered</h2>
                <div className="flex flex-wrap gap-2">
                  {vendor.services_offered.map((s, i) => <span key={i} className="px-3 py-1 bg-gray-100 rounded-full text-sm">{s}</span>)}
                </div>
              </div>
            )}
          </div>
          <div>
            <VendorDetailClient vendor={vendor} category={category} related={related} />
          </div>
        </div>
      </div>
    </>
  )
}
