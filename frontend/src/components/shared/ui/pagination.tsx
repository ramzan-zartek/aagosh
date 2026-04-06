'use client'

import { useRouter, useSearchParams, usePathname } from 'next/navigation'

export function Pagination({ count, pageSize = 20 }: { count: number; pageSize?: number }) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const currentPage = Number(searchParams.get('page') || 1)
  const totalPages = Math.ceil(count / pageSize)

  if (totalPages <= 1) return null

  const goToPage = (page: number) => {
    const params = new URLSearchParams(searchParams.toString())
    if (page > 1) params.set('page', String(page))
    else params.delete('page')
    router.push(`${pathname}?${params.toString()}`)
  }

  return (
    <div className="flex items-center justify-center gap-2 mt-8">
      <button onClick={() => goToPage(currentPage - 1)} disabled={currentPage <= 1} className="px-3 py-1.5 border rounded text-sm disabled:opacity-30">Previous</button>
      <span className="text-sm text-gray-600">Page {currentPage} of {totalPages}</span>
      <button onClick={() => goToPage(currentPage + 1)} disabled={currentPage >= totalPages} className="px-3 py-1.5 border rounded text-sm disabled:opacity-30">Next</button>
    </div>
  )
}
