import { notFound } from 'next/navigation'
import { SUPPORTED_COUNTRIES } from '@/constants'

export default async function CountryLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ country: string }>
}) {
  const { country } = await params
  if (!SUPPORTED_COUNTRIES.includes(country as typeof SUPPORTED_COUNTRIES[number])) {
    notFound()
  }
  return <>{children}</>
}
