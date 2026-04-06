import { NextIntlClientProvider } from 'next-intl'
import { getMessages } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { SUPPORTED_LOCALES } from '@/constants'
import { AuthProvider } from '@/contexts/auth-provider'
import { LocationProvider } from '@/contexts/location-provider'
import { Header } from '@/components/layout/header'
import { Footer } from '@/components/layout/footer'
import { LoginModal } from '@/components/auth/login-modal'

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ country: string; locale: string }>
}) {
  const { locale } = await params
  if (!SUPPORTED_LOCALES.includes(locale as typeof SUPPORTED_LOCALES[number])) {
    notFound()
  }

  const messages = await getMessages()

  return (
    <NextIntlClientProvider messages={messages}>
      <AuthProvider>
        <LocationProvider>
          <Header />
          <main className="min-h-screen">{children}</main>
          <Footer />
          <LoginModal />
        </LocationProvider>
      </AuthProvider>
    </NextIntlClientProvider>
  )
}
