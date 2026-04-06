import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'EZvenues - Find Venues & Vendors for Your Event',
  description: 'Discover and book the best venues and vendors for weddings, parties, and events.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
