'use client'

import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import { useTranslations } from 'next-intl'

export function SortBar({ count }: { count: number }) {
  const t = useTranslations('common')
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const currentSort = searchParams.get('ordering') || ''

  const handleSort = (ordering: string) => {
    const params = new URLSearchParams(searchParams.toString())
    if (ordering) params.set('ordering', ordering)
    else params.delete('ordering')
    params.delete('page')
    router.push(`${pathname}?${params.toString()}`)
  }

  return (
    <div className="flex items-center justify-between mb-6">
      <p className="text-sm text-gray-500">{count} results</p>
      <div className="flex items-center gap-2">
        <span className="text-sm text-gray-600">{t('sortBy')}:</span>
        <select value={currentSort} onChange={(e) => handleSort(e.target.value)} className="px-2 py-1 border rounded text-sm">
          <option value="">Default</option>
          <option value="-rating">{t('rating')}</option>
          <option value="-created_at">{t('newest')}</option>
          <option value="budget_min">Price: Low to High</option>
          <option value="-budget_min">Price: High to Low</option>
        </select>
      </div>
    </div>
  )
}
