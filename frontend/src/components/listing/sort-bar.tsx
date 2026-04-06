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
    <div className="flex items-center justify-between mb-12">
      <p className="text-sm text-[var(--color-secondary)]">
        {count} {count === 1 ? 'result' : 'results'}
      </p>
      <div className="hidden md:flex items-center gap-2 text-[10px] uppercase tracking-widest font-bold text-[var(--color-outline)]">
        <span>{t('sortBy')}:</span>
        <select
          value={currentSort}
          onChange={(e) => handleSort(e.target.value)}
          className="bg-transparent border-none focus:ring-0 text-[var(--color-primary)] p-0 text-[10px] font-bold uppercase tracking-widest cursor-pointer"
        >
          <option value="">Exclusivity</option>
          <option value="-rating">{t('rating')}</option>
          <option value="-created_at">{t('newest')}</option>
          <option value="budget_min">Price: Low to High</option>
          <option value="-budget_min">Price: High to Low</option>
        </select>
      </div>
    </div>
  )
}
