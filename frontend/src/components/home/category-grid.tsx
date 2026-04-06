import Link from 'next/link'
import type { Category } from '@/types'

interface CategoryGridProps {
  title: string
  categories: Category[]
  basePath: string
}

export function CategoryGrid({ title, categories, basePath }: CategoryGridProps) {
  if (categories.length === 0) return null

  return (
    <section className="py-12">
      <h2 className="text-2xl font-bold mb-6">{title}</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`${basePath}/${cat.slug}`}
            className="group p-4 border border-gray-200 rounded-xl hover:border-[var(--color-primary)] hover:shadow-md transition text-center"
          >
            <h3 className="font-medium text-gray-900 group-hover:text-[var(--color-primary)]">{cat.name}</h3>
            <p className="text-sm text-gray-500 mt-1">{cat.subcategories.length} services</p>
          </Link>
        ))}
      </div>
    </section>
  )
}
