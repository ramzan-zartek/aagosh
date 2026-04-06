import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'About Us | Aagosh',
  description: 'Aagosh is a curated editorial marketplace connecting discerning couples with the finest venues and artisan vendors.',
}

export default function AboutPage() {
  return (
    <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Hero */}
      <section className="py-20 md:py-32 text-center max-w-3xl mx-auto">
        <p className="text-[10px] uppercase tracking-[0.3em] text-[var(--color-primary)] font-bold mb-6">
          The Editorial Marketplace
        </p>
        <h1 className="font-headline italic text-4xl md:text-6xl text-[var(--color-on-surface)] mb-6 leading-tight">
          Curating Your Most Celebrated Moments
        </h1>
        <div className="w-16 h-px mx-auto mb-8" style={{ background: 'var(--color-primary-container)' }} />
        <p className="text-[var(--color-secondary)] text-lg leading-relaxed">
          Aagosh is more than a directory. We are a curated editorial platform that connects
          discerning couples and event planners with the finest venues and artisan vendors —
          each personally vetted to meet our exacting standards of excellence.
        </p>
      </section>

      {/* Values */}
      <section className="py-16 border-t border-[var(--color-outline-variant)]/20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-16">
          <div className="text-center">
            <span className="material-symbols-outlined text-4xl text-[var(--color-primary)] mb-4 block">verified</span>
            <h3 className="font-headline italic text-xl mb-3 text-[var(--color-on-surface)]">Rigorously Vetted</h3>
            <p className="text-sm text-[var(--color-secondary)] leading-relaxed">
              Every venue and vendor undergoes a meticulous editorial review. We evaluate hospitality standards,
              aesthetic integrity, and service excellence before featuring them on our platform.
            </p>
          </div>
          <div className="text-center">
            <span className="material-symbols-outlined text-4xl text-[var(--color-primary)] mb-4 block">diamond</span>
            <h3 className="font-headline italic text-xl mb-3 text-[var(--color-on-surface)]">Luxury Curated</h3>
            <p className="text-sm text-[var(--color-secondary)] leading-relaxed">
              From historic palatial venues to contemporary architectural marvels, our collection
              represents the pinnacle of event hosting. We curate experiences, not just listings.
            </p>
          </div>
          <div className="text-center">
            <span className="material-symbols-outlined text-4xl text-[var(--color-primary)] mb-4 block">support_agent</span>
            <h3 className="font-headline italic text-xl mb-3 text-[var(--color-on-surface)]">Concierge Service</h3>
            <p className="text-sm text-[var(--color-secondary)] leading-relaxed">
              Our dedicated concierge team negotiates exclusive rates, coordinates site visits,
              and ensures every detail of your celebration receives the attention it deserves.
            </p>
          </div>
        </div>
      </section>

      {/* Story */}
      <section className="py-16 border-t border-[var(--color-outline-variant)]/20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
          <div>
            <p className="text-[10px] uppercase tracking-[0.3em] text-[var(--color-primary)] font-bold mb-4">
              Our Story
            </p>
            <h2 className="font-headline italic text-3xl md:text-4xl text-[var(--color-on-surface)] mb-6">
              Where Excellence Meets Celebration
            </h2>
            <div className="space-y-4 text-[var(--color-secondary)] text-sm leading-relaxed">
              <p>
                Born from the belief that every celebration deserves to be extraordinary, Aagosh
                was founded to bridge the gap between discerning event planners and the world's
                finest hospitality artisans.
              </p>
              <p>
                Our editorial team travels extensively, personally visiting and evaluating each venue
                and vendor before they join our curated collection. This hands-on approach ensures
                that when you discover a listing on Aagosh, you can trust it represents the very best.
              </p>
              <p>
                We understand that planning a celebration — whether a grand wedding, an intimate
                gathering, or a corporate milestone — is both deeply personal and profoundly important.
                That's why we built Aagosh: to make the journey of discovery as beautiful as the
                celebration itself.
              </p>
            </div>
          </div>
          <div className="aspect-[4/5] rounded-xl overflow-hidden bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-primary-container)] flex items-end p-8">
            <div>
              <p className="font-headline italic text-3xl text-white/90 mb-2">500+</p>
              <p className="text-[10px] uppercase tracking-[0.2em] text-white/50">Elite Venues & Vendors</p>
              <div className="w-10 h-px bg-white/20 my-4" />
              <p className="font-headline italic text-3xl text-white/90 mb-2">12k+</p>
              <p className="text-[10px] uppercase tracking-[0.2em] text-white/50">Luxury Events Facilitated</p>
              <div className="w-10 h-px bg-white/20 my-4" />
              <p className="font-headline italic text-3xl text-white/90 mb-2">98%</p>
              <p className="text-[10px] uppercase tracking-[0.2em] text-white/50">Client Satisfaction</p>
            </div>
          </div>
        </div>
      </section>

      {/* Contact */}
      <section className="py-16 border-t border-[var(--color-outline-variant)]/20 mb-16">
        <div className="text-center max-w-xl mx-auto">
          <h2 className="font-headline italic text-3xl text-[var(--color-on-surface)] mb-4">Get in Touch</h2>
          <p className="text-sm text-[var(--color-secondary)] mb-8">
            Have questions about our platform or interested in featuring your venue or service?
            We'd love to hear from you.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="mailto:info@ezvenues.com"
              className="btn-gold px-8 py-3 rounded-sm text-xs tracking-widest inline-flex items-center justify-center gap-2">
              <span className="material-symbols-outlined text-sm">mail</span>
              info@ezvenues.com
            </a>
            <a href="/vendor/register"
              className="btn-ghost px-8 py-3 rounded-sm text-xs tracking-widest inline-flex items-center justify-center gap-2">
              <span className="material-symbols-outlined text-sm">storefront</span>
              Join as Vendor
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}
