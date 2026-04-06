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
    <section className="py-16 md:py-24 space-y-12">
      <div className="flex flex-col items-center text-center space-y-4">
        <h2 className="font-headline italic text-3xl md:text-4xl text-[var(--color-on-surface)]">{title}</h2>
        <p className="text-[var(--color-secondary)] font-body max-w-xl text-sm">
          From sun-drenched coastlines to grand ballrooms, discover spaces that define architectural elegance.
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`${basePath}/${cat.slug}`}
            className="group flex flex-col items-center gap-4 cursor-pointer"
          >
            <div className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-[var(--color-surface-container-low)] border border-[var(--color-outline-variant)]/20 flex items-center justify-center group-hover:border-[var(--color-primary)] group-hover:bg-[var(--color-primary-fixed)] transition-all duration-300">
              <span className="material-symbols-outlined text-3xl text-[var(--color-primary)]">
                {cat.icon || 'location_city'}
              </span>
            </div>
            <div className="text-center space-y-1">
              <h3 className="font-headline italic text-sm md:text-base text-[var(--color-on-surface)] group-hover:text-[var(--color-primary)] transition-colors">
                {cat.name}
              </h3>
              <p className="text-[10px] tracking-[0.2em] uppercase text-[var(--color-secondary)]">
                {cat.subcategories.length} {cat.subcategories.length === 1 ? 'service' : 'services'}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}
