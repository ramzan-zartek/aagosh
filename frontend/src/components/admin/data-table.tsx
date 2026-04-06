'use client'

import { useRouter, useSearchParams, usePathname } from 'next/navigation'

interface Column<T> {
  key: string
  label: string
  render?: (item: T) => React.ReactNode
}

interface DataTableProps<T> {
  columns: Column<T>[]
  data: T[]
  totalCount: number
  pageSize?: number
  onRowClick?: (item: T) => void
  loading?: boolean
}

export function DataTable<T extends { id: number }>({ columns, data, totalCount, pageSize = 20, onRowClick, loading }: DataTableProps<T>) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const currentPage = Number(searchParams.get('page') || 1)
  const totalPages = Math.ceil(totalCount / pageSize)

  const goToPage = (page: number) => {
    const params = new URLSearchParams(searchParams.toString())
    if (page > 1) params.set('page', String(page))
    else params.delete('page')
    router.push(`${pathname}?${params.toString()}`)
  }

  if (loading) return (
    <div className="flex items-center gap-3 py-12 justify-center"
      style={{ background: 'white', border: '1px solid var(--color-outline-variant)', borderRadius: '2px', color: 'var(--color-on-surface-variant)' }}>
      <span className="material-symbols-outlined text-[20px]">progress_activity</span>
      <span className="text-sm">Loading data...</span>
    </div>
  )

  return (
    <div className="rounded-sm overflow-hidden"
      style={{ background: 'white', border: '1px solid var(--color-outline-variant)', boxShadow: 'var(--shadow-card)' }}>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr style={{ background: 'var(--color-surface-container-low)', borderBottom: '1px solid var(--color-outline-variant)' }}>
              {columns.map((col) => (
                <th key={col.key} className="text-left px-5 py-3.5">
                  <span className="text-[11px] uppercase tracking-widest font-medium"
                    style={{ color: 'var(--color-on-surface-variant)' }}>
                    {col.label}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-5 py-16 text-center">
                  <span className="material-symbols-outlined text-3xl block mb-2" style={{ color: 'var(--color-outline)' }}>
                    search_off
                  </span>
                  <span className="text-sm" style={{ color: 'var(--color-on-surface-variant)' }}>No records found</span>
                </td>
              </tr>
            ) : (
              data.map((item, idx) => (
                <tr
                  key={item.id}
                  onClick={() => onRowClick?.(item)}
                  className={`transition-colors ${onRowClick ? 'cursor-pointer' : ''}`}
                  style={{
                    borderBottom: idx < data.length - 1 ? '1px solid var(--color-outline-variant)' : 'none',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--color-surface-container-low)')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = 'white')}
                >
                  {columns.map((col) => (
                    <td key={col.key} className="px-5 py-4">
                      {col.render ? col.render(item) : (
                        <span style={{ color: 'var(--color-on-surface)' }}>
                          {(item as Record<string, unknown>)[col.key] as React.ReactNode}
                        </span>
                      )}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between px-5 py-4"
          style={{ borderTop: '1px solid var(--color-outline-variant)', background: 'var(--color-surface-container-low)' }}>
          <span className="text-[11px] uppercase tracking-widest" style={{ color: 'var(--color-on-surface-variant)' }}>
            {totalCount} records
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => goToPage(currentPage - 1)}
              disabled={currentPage <= 1}
              className="flex items-center gap-1 px-3 py-1.5 rounded-sm text-xs uppercase tracking-widest transition-all disabled:opacity-30"
              style={{ border: '1.5px solid var(--color-outline-variant)', color: 'var(--color-on-surface-variant)' }}
            >
              <span className="material-symbols-outlined text-[14px]">arrow_back</span>
              Prev
            </button>
            <span className="px-3 py-1.5 text-[11px] uppercase tracking-widest" style={{ color: 'var(--color-on-surface-variant)' }}>
              {currentPage} / {totalPages}
            </span>
            <button
              onClick={() => goToPage(currentPage + 1)}
              disabled={currentPage >= totalPages}
              className="flex items-center gap-1 px-3 py-1.5 rounded-sm text-xs uppercase tracking-widest transition-all disabled:opacity-30"
              style={{ border: '1.5px solid var(--color-outline-variant)', color: 'var(--color-on-surface-variant)' }}
            >
              Next
              <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
