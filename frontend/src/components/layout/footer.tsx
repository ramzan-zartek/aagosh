import Link from 'next/link'

export function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-white text-lg font-bold mb-4">EZvenues</h3>
            <p className="text-sm">Find the perfect venue and vendors for your event.</p>
          </div>
          <div>
            <h4 className="text-white text-sm font-semibold mb-3">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/in/en/venues" className="hover:text-white">Venues</Link></li>
              <li><Link href="/in/en/vendors" className="hover:text-white">Vendors</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white text-sm font-semibold mb-3">Contact</h4>
            <p className="text-sm">info@ezvenues.com</p>
          </div>
        </div>
        <div className="border-t border-gray-800 mt-8 pt-8 text-sm text-center">
          &copy; {new Date().getFullYear()} EZvenues. All rights reserved.
        </div>
      </div>
    </footer>
  )
}
