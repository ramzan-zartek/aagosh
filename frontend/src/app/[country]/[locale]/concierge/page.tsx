import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Concierge Service | Aagosh',
  description: 'Our dedicated concierge team negotiates exclusive rates and coordinates every detail of your celebration.',
}

export default function ConciergePage() {
  return (
    <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Hero */}
      <section className="py-20 md:py-32 max-w-3xl mx-auto text-center">
        <p className="text-[10px] uppercase tracking-[0.3em] text-[var(--color-primary)] font-bold mb-6">
          White-Glove Service
        </p>
        <h1 className="font-headline italic text-4xl md:text-6xl text-[var(--color-on-surface)] mb-6 leading-tight">
          Get the Lowest Rate, Guaranteed
        </h1>
        <div className="w-16 h-px mx-auto mb-8" style={{ background: 'var(--color-primary-container)' }} />
        <p className="text-[var(--color-secondary)] text-lg leading-relaxed">
          Our concierge team personally negotiates with venues and vendors on your behalf,
          ensuring you receive exclusive rates and preferential terms that aren't available
          through direct booking.
        </p>
      </section>

      {/* How it works */}
      <section className="py-16 border-t border-[var(--color-outline-variant)]/20">
        <div className="text-center mb-16">
          <p className="text-[10px] uppercase tracking-[0.3em] text-[var(--color-primary)] font-bold mb-4">
            The Process
          </p>
          <h2 className="font-headline italic text-3xl md:text-4xl text-[var(--color-on-surface)]">
            How It Works
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-8">
          <div className="text-center">
            <div className="w-16 h-16 rounded-full mx-auto mb-6 flex items-center justify-center"
              style={{ background: 'rgba(119,90,25,0.08)', border: '1px solid rgba(119,90,25,0.15)' }}>
              <span className="font-headline italic text-2xl text-[var(--color-primary)]">1</span>
            </div>
            <h3 className="font-headline italic text-xl mb-3 text-[var(--color-on-surface)]">Share Your Vision</h3>
            <p className="text-sm text-[var(--color-secondary)] leading-relaxed">
              Tell us about your event — the date, guest count, preferred location, budget, and any
              special requirements. The more details you share, the better we can serve you.
            </p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 rounded-full mx-auto mb-6 flex items-center justify-center"
              style={{ background: 'rgba(119,90,25,0.08)', border: '1px solid rgba(119,90,25,0.15)' }}>
              <span className="font-headline italic text-2xl text-[var(--color-primary)]">2</span>
            </div>
            <h3 className="font-headline italic text-xl mb-3 text-[var(--color-on-surface)]">We Negotiate</h3>
            <p className="text-sm text-[var(--color-secondary)] leading-relaxed">
              Our concierge team contacts matching venues and vendors directly, leveraging our
              industry relationships to secure exclusive rates, complimentary upgrades, and
              preferential booking terms.
            </p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 rounded-full mx-auto mb-6 flex items-center justify-center"
              style={{ background: 'rgba(119,90,25,0.08)', border: '1px solid rgba(119,90,25,0.15)' }}>
              <span className="font-headline italic text-2xl text-[var(--color-primary)]">3</span>
            </div>
            <h3 className="font-headline italic text-xl mb-3 text-[var(--color-on-surface)]">You Choose</h3>
            <p className="text-sm text-[var(--color-secondary)] leading-relaxed">
              We present you with a curated shortlist of the best options, complete with negotiated
              pricing and exclusive terms. You select the one that resonates with your vision.
            </p>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-16 border-t border-[var(--color-outline-variant)]/20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-start">
          <div>
            <p className="text-[10px] uppercase tracking-[0.3em] text-[var(--color-primary)] font-bold mb-4">
              Why Concierge
            </p>
            <h2 className="font-headline italic text-3xl md:text-4xl text-[var(--color-on-surface)] mb-8">
              The Aagosh Advantage
            </h2>
            <div className="space-y-6">
              {[
                { icon: 'savings', title: 'Exclusive Rates', desc: 'Save 15-30% compared to direct booking through our negotiated partnerships.' },
                { icon: 'schedule', title: 'Time Saved', desc: 'We handle the research, calls, and negotiations — you focus on the celebration.' },
                { icon: 'workspace_premium', title: 'VIP Treatment', desc: 'Our clients receive priority booking, complimentary upgrades, and dedicated support.' },
                { icon: 'handshake', title: 'Trusted Partners', desc: 'Every recommendation comes from our vetted collection of premium venues and vendors.' },
              ].map((item) => (
                <div key={item.title} className="flex gap-4">
                  <div className="w-10 h-10 rounded-sm flex items-center justify-center shrink-0"
                    style={{ background: 'rgba(119,90,25,0.08)' }}>
                    <span className="material-symbols-outlined text-[var(--color-primary)]">{item.icon}</span>
                  </div>
                  <div>
                    <h4 className="font-medium text-[var(--color-on-surface)] mb-1">{item.title}</h4>
                    <p className="text-sm text-[var(--color-secondary)] leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* CTA Card */}
          <div className="rounded-xl p-8 md:p-10 sticky top-28"
            style={{ background: 'linear-gradient(135deg, #775a19 0%, #c5a059 100%)' }}>
            <h3 className="font-headline italic text-2xl text-white mb-3">
              Ready to Get Started?
            </h3>
            <p className="text-sm text-white/70 leading-relaxed mb-8">
              Browse our venue and vendor collections, find a listing you love, and click
              "Get Lowest Rate" — our concierge team will take it from there.
            </p>
            <div className="space-y-3">
              <a href="/in/en/venues"
                className="block w-full py-3 bg-white text-[var(--color-primary)] rounded-sm text-xs uppercase tracking-widest text-center font-bold hover:bg-white/90 transition-colors">
                Browse Venues
              </a>
              <a href="/in/en/vendors"
                className="block w-full py-3 border border-white/30 text-white rounded-sm text-xs uppercase tracking-widest text-center hover:bg-white/10 transition-colors">
                Browse Vendors
              </a>
            </div>
            <div className="mt-8 pt-6 border-t border-white/15">
              <p className="text-[10px] uppercase tracking-[0.2em] text-white/40 mb-2">Or contact us directly</p>
              <a href="mailto:concierge@ezvenues.com" className="text-white/80 text-sm hover:text-white transition-colors">
                concierge@ezvenues.com
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 border-t border-[var(--color-outline-variant)]/20 mb-16">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="font-headline italic text-3xl text-[var(--color-on-surface)]">
              Frequently Asked
            </h2>
          </div>
          <div className="space-y-6">
            {[
              { q: 'Is there a fee for the concierge service?', a: 'Our concierge service is complimentary for all registered users. We earn a small referral from venue and vendor partners, which means our interests are aligned with finding you the best deal.' },
              { q: 'How quickly will I receive options?', a: 'Our team typically presents curated options within 24-48 hours, depending on the complexity of your requirements and venue availability.' },
              { q: 'Can I use concierge for any listing on Aagosh?', a: 'Yes! Click "Get Lowest Rate" on any venue or vendor detail page to submit a concierge request. Our team will negotiate on your behalf.' },
              { q: 'What if I\'m not satisfied with the options?', a: 'We\'ll work with you iteratively until we find the perfect match. There\'s no obligation to book, and you can refine your requirements at any time.' },
            ].map((faq, i) => (
              <div key={i} className="pb-6 border-b border-[var(--color-outline-variant)]/20">
                <h4 className="font-medium text-[var(--color-on-surface)] mb-2">{faq.q}</h4>
                <p className="text-sm text-[var(--color-secondary)] leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
