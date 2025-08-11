import { Head, Link } from '@inertiajs/react';
import { Clock, Phone, MapPin, Activity } from 'lucide-react';
import { ReactNode } from 'react';

interface PublicLayoutProps {
  children: ReactNode;
  title?: string;
  description?: string;
}

export default function PublicLayout({ children, title, description }: PublicLayoutProps) {
  return (
    <>
      <Head>
        <title>{title ? `${title} - Sistem Antrian Lab` : 'Sistem Antrian Lab'}</title>
        <meta name="description" content={description || 'Sistem Antrian Laboratorium Online'} />
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        {/* Header */}
        <header className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              {/* Logo */}
              <Link href="/" className="flex items-center space-x-3">
                <div className="bg-blue-600 p-2 rounded-lg">
                  <Activity className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900">Lab Antrian</h1>
                  <p className="text-xs text-gray-500">Sistem Antrian Online</p>
                </div>
              </Link>

              {/* Navigation */}
              <nav className="hidden md:flex items-center space-x-8">
                <Link 
                  href="/" 
                  className="text-gray-700 hover:text-blue-600 font-medium transition-colors"
                >
                  Beranda
                </Link>
                <Link 
                  href="/daftar" 
                  className="text-gray-700 hover:text-blue-600 font-medium transition-colors"
                >
                  Daftar Antrian
                </Link>
                <Link 
                  href="/dashboard" 
                  className="text-gray-700 hover:text-blue-600 font-medium transition-colors"
                >
                  Cek Antrian
                </Link>
                <Link 
                  href="/login" 
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Login Petugas
                </Link>
              </nav>

              {/* Mobile menu button */}
              <div className="md:hidden">
                <button className="text-gray-700 hover:text-blue-600">
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1">
          {children}
        </main>

        {/* Footer */}
        <footer className="bg-gray-900 text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              {/* Lab Info */}
              <div className="col-span-1 md:col-span-2">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="bg-blue-600 p-2 rounded-lg">
                    <Activity className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold">Lab Antrian</h3>
                    <p className="text-gray-400 text-sm">Sistem Antrian Online</p>
                  </div>
                </div>
                <p className="text-gray-400 mb-4">
                  Sistem antrian laboratorium yang memudahkan pasien untuk mendaftar 
                  dan memantau antrian secara real-time.
                </p>
              </div>

              {/* Contact Info */}
              <div>
                <h4 className="text-lg font-semibold mb-4">Kontak</h4>
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <Phone className="h-4 w-4 text-blue-400" />
                    <span className="text-gray-400">(021) 123-4567</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <MapPin className="h-4 w-4 text-blue-400" />
                    <span className="text-gray-400">Jl. Kesehatan No. 123, Jakarta</span>
                  </div>
                </div>
              </div>

              {/* Operating Hours */}
              <div>
                <h4 className="text-lg font-semibold mb-4">Jam Operasional</h4>
                <div className="space-y-2">
                  <div className="flex items-center space-x-3">
                    <Clock className="h-4 w-4 text-blue-400" />
                    <div className="text-gray-400">
                      <p>Senin - Jumat</p>
                      <p className="text-sm">07:00 - 16:00</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Clock className="h-4 w-4 text-blue-400" />
                    <div className="text-gray-400">
                      <p>Sabtu</p>
                      <p className="text-sm">07:00 - 12:00</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t border-gray-800 mt-8 pt-8 text-center">
              <p className="text-gray-400">
                &copy; 2024 Lab Antrian. Semua hak dilindungi.
              </p>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}