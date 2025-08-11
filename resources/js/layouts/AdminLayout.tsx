import { Head, Link, usePage } from '@inertiajs/react';
import { 
  LayoutDashboard, 
  Users, 
  ClipboardList, 
  Settings, 
  BarChart3, 
  LogOut, 
  Menu,
  X,
  ChevronRight,
  Bell,
  User
} from 'lucide-react';
import { ReactNode, useState } from 'react';
import { SharedData, BreadcrumbItem } from '@/types';

interface AdminLayoutProps {
  children: ReactNode;
  title?: string;
  description?: string;
  breadcrumbs?: BreadcrumbItem[];
}

const navigation = [
  { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  { name: 'Manajemen User', href: '/admin/users', icon: Users },
  { name: 'Antrian', href: '/admin/antrian', icon: ClipboardList },
  { name: 'Laporan', href: '/admin/reports', icon: BarChart3 },
  { name: 'Pengaturan', href: '/admin/settings', icon: Settings },
];

export default function AdminLayout({ children, title, description, breadcrumbs = [] }: AdminLayoutProps) {
  const { auth } = usePage<SharedData>().props;
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const currentPath = usePage().url;

  return (
    <>
      <Head>
        <title>{title ? `${title} - Admin Panel` : 'Admin Panel'}</title>
      </Head>

      <div className="min-h-screen bg-gray-50">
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
          fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        `}>
          <div className="flex items-center justify-between h-16 px-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="bg-blue-600 p-2 rounded-lg">
                <LayoutDashboard className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-900">Admin Panel</h1>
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
          <nav className="mt-6 px-3">
            <div className="space-y-1">
              {navigation.map((item) => {
                const isActive = currentPath === item.href || currentPath.startsWith(item.href + '/');
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`
                      group flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors
                      ${isActive 
                        ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-700' 
                        : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }
                    `}
                  >
                    <item.icon className={`
                      mr-3 h-5 w-5 flex-shrink-0
                      ${isActive ? 'text-blue-700' : 'text-gray-400 group-hover:text-gray-500'}
                    `} />
                    {item.name}
                  </Link>
                );
              })}
            </div>
          </nav>

          {/* User info at bottom */}
          <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200">
            <div className="flex items-center space-x-3 mb-3">
              <div className="bg-gray-300 rounded-full p-2">
                <User className="h-4 w-4 text-gray-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {auth.user.name}
                </p>
                <p className="text-xs text-gray-500 truncate">
                  {auth.user.email}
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
        <div className="lg:pl-64">
          {/* Top header */}
          <header className="bg-white shadow-sm border-b border-gray-200">
            <div className="flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8">
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => setSidebarOpen(true)}
                  className="lg:hidden text-gray-500 hover:text-gray-700"
                >
                  <Menu className="h-6 w-6" />
                </button>

                {/* Breadcrumbs */}
                {breadcrumbs.length > 0 && (
                  <nav className="flex items-center space-x-2 text-sm">
                    <Link href="/admin" className="text-gray-500 hover:text-gray-700">
                      Dashboard
                    </Link>
                    {breadcrumbs.map((crumb, index) => (
                      <div key={index} className="flex items-center space-x-2">
                        <ChevronRight className="h-4 w-4 text-gray-400" />
                        <Link 
                          href={crumb.href} 
                          className={`
                            ${index === breadcrumbs.length - 1 
                              ? 'text-gray-900 font-medium' 
                              : 'text-gray-500 hover:text-gray-700'
                            }
                          `}
                        >
                          {crumb.title}
                        </Link>
                      </div>
                    ))}
                  </nav>
                )}
              </div>

              {/* Right side */}
              <div className="flex items-center space-x-4">
                <button className="text-gray-500 hover:text-gray-700 relative">
                  <Bell className="h-5 w-5" />
                  <span className="absolute -top-1 -right-1 h-3 w-3 bg-red-500 rounded-full"></span>
                </button>
                
                <div className="flex items-center space-x-3">
                  <div className="bg-gray-300 rounded-full p-1">
                    <User className="h-6 w-6 text-gray-600" />
                  </div>
                  <div className="hidden md:block">
                    <p className="text-sm font-medium text-gray-900">{auth.user.name}</p>
                    <p className="text-xs text-gray-500">Administrator</p>
                  </div>
                </div>
              </div>
            </div>
          </header>

          {/* Page content */}
          <main className="flex-1">
            <div className="py-6">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {title && (
                  <div className="mb-6">
                    <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
                    {description && (
                      <p className="mt-2 text-gray-600">{description}</p>
                    )}
                  </div>
                )}
                {children}
              </div>
            </div>
          </main>
        </div>
      </div>
    </>
  );
}