import { Head, Link, usePage } from '@inertiajs/react';
import {
  LayoutDashboard,
  Mic,
  FileText,
  LogOut,
  Menu,
  X,
  User,
  Activity
} from 'lucide-react';
import { ReactNode, useState } from 'react';
import { SharedData } from '@/types';

interface PetugasLayoutProps {
  children: ReactNode;
  title?: string;
  description?: string;
}

const navigation = [
  { name: 'Dashboard', href: '/petugas', icon: LayoutDashboard },
  { name: 'Pemanggilan', href: '/petugas/pemanggilan', icon: Mic },
  { name: 'Input Hasil', href: '/petugas/hasil', icon: FileText },
];

export default function PetugasLayout({ children, title, description }: PetugasLayoutProps) {
  const { auth } = usePage<SharedData>().props;
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const currentPath = usePage().url;
  const normalizedPath = currentPath.split('?')[0];

  return (
    <>
      <Head>
        <title>{title ? `${title} - Panel Petugas` : 'Panel Petugas'}</title>
      </Head>

      <div className="flex flex-row h-screen bg-gray-50">
        {/* Mobile sidebar overlay */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          >
            <div className="fixed inset-0 bg-gray-600 bg-opacity-75" />
          </div>
        )}

        {/* Sidebar */}
        <div className={`
          w-64 bg-white shadow-lg flex-shrink-0 flex flex-col
          lg:block
          ${sidebarOpen ? 'fixed inset-y-0 left-0 z-50 transform translate-x-0' : 'fixed inset-y-0 left-0 z-50 transform -translate-x-full lg:relative lg:translate-x-0'}
          transition-transform duration-300 ease-in-out
        `}>
          <div className="flex items-center justify-between h-16 px-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="bg-green-600 p-2 rounded-lg">
                <Activity className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-900">Panel Petugas</h1>
                <p className="text-xs text-gray-500">Lab Antrian</p>
              </div>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-gray-500 hover:text-gray-700"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="mt-8 px-4">
            <div className="space-y-1">
              {navigation.map((item) => {
                // Aktif hanya jika path sama persis, atau berada di bawah item selain root dashboard
                const isActive = normalizedPath === item.href || (item.href !== '/petugas' && normalizedPath.startsWith(item.href + '/'));
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`
                      group flex items-center px-3 py-3 text-sm font-medium rounded-lg transition-colors
                      ${isActive
                        ? 'bg-green-50 text-green-700 border-r-2 border-green-700'
                        : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }
                    `}
                  >
                    <item.icon className={`
                      mr-3 h-5 w-5 flex-shrink-0
                      ${isActive ? 'text-green-700' : 'text-gray-400 group-hover:text-gray-500'}
                    `} />
                    {item.name}
                  </Link>
                );
              })}
            </div>
          </nav>

          {/* Quick Actions */}
          <div className="mt-10 px-4">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
              Aksi Cepat
            </h3>
            <div className="space-y-2">
              <button className="w-full flex items-center px-3 py-2 text-sm text-green-700 bg-green-50 rounded-lg hover:bg-green-100 transition-colors">
                <Mic className="mr-3 h-4 w-4" />
                Panggil Antrian
              </button>
              <button className="w-full flex items-center px-3 py-2 text-sm text-blue-700 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors">
                <FileText className="mr-3 h-4 w-4" />
                Input Hasil
              </button>
            </div>
          </div>

          {/* User info at bottom */}
          <div className="mt-auto p-4 border-t border-gray-200">
            <div className="flex items-center space-x-3 mb-3">
              <div className="bg-gray-300 rounded-full p-2">
                <User className="h-4 w-4 text-gray-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {auth.user.name}
                </p>
                <p className="text-xs text-gray-500 truncate">
                  Petugas Lab
                </p>
              </div>
            </div>
            <Link
              href="/logout"
              method="post"
              className="flex items-center w-full px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
            >
              <LogOut className="mr-3 h-4 w-4" />
              Logout
            </Link>
          </div>
        </div>

        {/* Main content */}
        <div className="flex-1 flex flex-col overflow-hidden min-w-0">
          {/* Top header */}
          <header className="bg-white shadow-sm border-b border-gray-200 flex-shrink-0">
            <div className="flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8">
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => setSidebarOpen(true)}
                  className="lg:hidden text-gray-500 hover:text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 rounded-md p-1"
                >
                  <Menu className="h-6 w-6" />
                </button>

                {title && (
                  <h1 className="text-xl font-semibold text-gray-900">{title}</h1>
                )}
              </div>

              {/* Right side - Current time and user */}
              <div className="flex items-center space-x-4">
                <div className="hidden sm:block text-sm text-gray-500">
                  {new Date().toLocaleString('id-ID', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </div>

                <div className="flex items-center space-x-3">
                  <div className="bg-gray-300 rounded-full p-1">
                    <User className="h-6 w-6 text-gray-600" />
                  </div>
                  <div className="hidden md:block">
                    <p className="text-sm font-medium text-gray-900">{auth.user.name}</p>
                    <p className="text-xs text-gray-500">Petugas Lab</p>
                  </div>
                </div>
              </div>
            </div>
          </header>

          {/* Page content */}
          <main className="flex-1 overflow-y-auto">
            <div className="py-6 lg:py-8">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="space-y-6">
                  {children}
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
    </>
  );
}
