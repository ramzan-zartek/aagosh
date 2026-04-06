const STATUS_STYLES: Record<string, string> = {
  draft: 'bg-gray-100 text-gray-700',
  pending: 'bg-yellow-50 text-yellow-700',
  published: 'bg-green-50 text-green-700',
  rejected: 'bg-red-50 text-red-700',
}

export function ListingStatusBadge({ status }: { status: string }) {
  const s = status || 'draft'
  return (
    <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_STYLES[s] || STATUS_STYLES.draft}`}>
      {s.charAt(0).toUpperCase() + s.slice(1).replace('_', ' ')}
    </span>
  )
}
