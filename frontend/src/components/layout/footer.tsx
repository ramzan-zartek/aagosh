'use client'

import Link from 'next/link'

const quickLinks = [
  { label: 'Venues', href: '/in/en/venues' },
  { label: 'Vendors', href: '/in/en/vendors' },
  { label: 'About Us', href: '/in/en/about' },
  { label: 'Concierge', href: '/in/en/concierge' },
]

const serviceLinks = [
  { label: 'Wedding Planning', href: '/in/en/services/weddings' },
  { label: 'Corporate Events', href: '/in/en/services/corporate' },
  { label: 'Private Celebrations', href: '/in/en/services/celebrations' },
  { label: 'Destination Events', href: '/in/en/services/destination' },
]

const supportLinks = [
  { label: 'Enquire Now', href: '/in/en/enquire' },
  { label: 'Join as Vendor', href: '/in/en/vendor/register' },
  { label: 'Privacy Policy', href: '/in/en/privacy' },
  { label: 'Terms of Service', href: '/in/en/terms' },
]

const socialLinks = [
  { icon: 'instagram', label: 'Instagram', href: 'https://instagram.com/aagosh' },
  { icon: 'pinterest', label: 'Pinterest', href: 'https://pinterest.com/aagosh' },
  { icon: 'facebook', label: 'Facebook', href: 'https://facebook.com/aagosh' },
]

export function Footer() {
  return (
    <footer style={{ background: 'var(--color-inverse-surface)', color: 'var(--color-inverse-on-surface)' }}>
      <div className="max-w-[1280px] mx-auto px-6 lg:px-10 pt-16 pb-8">

        {/* Top grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12"
          style={{ borderBottom: '1px solid rgba(244,240,239,0.12)' }}
        >

          {/* Brand column */}
          <div className="lg:col-span-1">
            <Link
              href="/in/en"
              className="font-headline italic text-[2rem] leading-none tracking-wide block mb-3"
              style={{ color: 'var(--color-primary-container)' }}
            >
              Aagosh
            </Link>
            <p
              className="text-[0.7rem] tracking-[0.15em] uppercase mb-5"
              style={{ color: 'var(--color-inverse-on-surface)', opacity: 0.6 }}
            >
              The Editorial Marketplace
            </p>
            <p className="text-sm leading-relaxed" style={{ opacity: 0.65 }}>
              Curating the finest venues, vendors, and artisan experiences for your most celebrated moments.
            </p>

            {/* Social icons */}
            <div className="flex items-center gap-4 mt-6">
              {socialLinks.map(({ icon, label, href }) => (
                <a
                  key={icon}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="w-9 h-9 rounded-full flex items-center justify-center transition-colors duration-200"
                  style={{
                    border: '1px solid rgba(244,240,239,0.2)',
                    color: 'var(--color-inverse-on-surface)',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = 'var(--color-primary-container)'
                    e.currentTarget.style.color = 'var(--color-primary-container)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'rgba(244,240,239,0.2)'
                    e.currentTarget.style.color = 'var(--color-inverse-on-surface)'
                  }}
                >
                  <span className="material-symbols-outlined text-[16px]">{icon}</span>
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h5
              className="text-[0.65rem] font-semibold tracking-[0.2em] uppercase mb-5"
              style={{ color: 'var(--color-primary-container)' }}
            >
              Quick Links
            </h5>
            <ul className="space-y-3">
              {quickLinks.map(({ label, href }) => (
                <li key={label}>
                  <Link
                    href={href}
                    className="text-sm transition-colors duration-200"
                    style={{ opacity: 0.65, color: 'inherit' }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.opacity = '1'
                      e.currentTarget.style.color = 'var(--color-primary-container)'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.opacity = '0.65'
                      e.currentTarget.style.color = 'inherit'
                    }}
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div>
            <h5
              className="text-[0.65rem] font-semibold tracking-[0.2em] uppercase mb-5"
              style={{ color: 'var(--color-primary-container)' }}
            >
              Services
            </h5>
            <ul className="space-y-3">
              {serviceLinks.map(({ label, href }) => (
                <li key={label}>
                  <Link
                    href={href}
                    className="text-sm transition-colors duration-200"
                    style={{ opacity: 0.65, color: 'inherit' }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.opacity = '1'
                      e.currentTarget.style.color = 'var(--color-primary-container)'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.opacity = '0.65'
                      e.currentTarget.style.color = 'inherit'
                    }}
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h5
              className="text-[0.65rem] font-semibold tracking-[0.2em] uppercase mb-5"
              style={{ color: 'var(--color-primary-container)' }}
            >
              Support
            </h5>
            <ul className="space-y-3">
              {supportLinks.map(({ label, href }) => (
                <li key={label}>
                  <Link
                    href={href}
                    className="text-sm transition-colors duration-200"
                    style={{ opacity: 0.65, color: 'inherit' }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.opacity = '1'
                      e.currentTarget.style.color = 'var(--color-primary-container)'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.opacity = '0.65'
                      e.currentTarget.style.color = 'inherit'
                    }}
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>

            {/* Email */}
            <div className="mt-6">
              <p className="text-[0.65rem] tracking-[0.15em] uppercase mb-1" style={{ opacity: 0.5 }}>
                Contact
              </p>
              <a
                href="mailto:hello@aagosh.com"
                className="text-sm transition-colors duration-200"
                style={{ opacity: 0.65, color: 'inherit' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.opacity = '1'
                  e.currentTarget.style.color = 'var(--color-primary-container)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.opacity = '0.65'
                  e.currentTarget.style.color = 'inherit'
                }}
              >
                hello@aagosh.com
              </a>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-7">
          <p className="text-[0.7rem] tracking-wide" style={{ opacity: 0.45 }}>
            &copy; {new Date().getFullYear()} Aagosh. All rights reserved.
          </p>
          <p className="text-[0.7rem] tracking-[0.12em] uppercase" style={{ opacity: 0.35 }}>
            Curating your most celebrated moments
          </p>
        </div>

      </div>
    </footer>
  )
}
