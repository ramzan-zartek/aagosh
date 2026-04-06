export function ListingStatusBadge({ status }: { status: string }) {
  const s = status || 'draft'
  const badgeClass = `badge-${s}`
  return (
    <span
      className={`inline-flex items-center px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${badgeClass}`}
    >
      {s.charAt(0).toUpperCase() + s.slice(1).replace('_', ' ')}
    </span>
  )
}
