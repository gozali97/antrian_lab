import { useState } from 'react';
import { 
  Users as UsersIcon, 
  Plus, 
  Search, 
  Filter, 
  Edit, 
  Trash2, 
  Eye, 
  MoreHorizontal,
  UserPlus,
  Shield,
  ShieldCheck,
  Mail,
  Phone,
  Calendar,
  CheckCircle,
  XCircle
} from 'lucide-react';
import AdminLayout from '@/layouts/AdminLayout';
import { router } from '@inertiajs/react';

interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;
  role: 'admin' | 'petugas' | 'user';
  status: 'active' | 'inactive';
  lastLogin?: string;
  createdAt: string;
  avatar?: string;
}

interface UsersPageProps {
  users?: User[];
  filters?: {
    search?: string;
    role?: string;
    status?: string;
  };
  pagination?: {
    current: number;
    total: number;
    perPage: number;
  };
}

export default function Users({ users, filters, pagination }: UsersPageProps) {
  const [searchTerm, setSearchTerm] = useState(filters?.search || '');
  const [roleFilter, setRoleFilter] = useState(filters?.role || 'all');
  const [statusFilter, setStatusFilter] = useState(filters?.status || 'all');
  const [selectedUsers, setSelectedUsers] = useState<number[]>([]);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);

  // Mock data untuk demo
  const mockUsers: User[] = [
    {
      id: 1,
      name: 'Dr. Ahmad Wijaya',
      email: 'ahmad.wijaya@lab.com',
      phone: '081234567890',
      role: 'admin',
      status: 'active',
      lastLogin: '2024-01-15T09:30:00',
      createdAt: '2024-01-01T08:00:00',
      avatar: 'https://ui-avatars.com/api/?name=Ahmad+Wijaya&background=3B82F6&color=fff'
    },
    {
      id: 2,
      name: 'Dr. Siti Nurhaliza',
      email: 'siti.nurhaliza@lab.com',
      phone: '081234567891',
      role: 'petugas',
      status: 'active',
      lastLogin: '2024-01-15T08:45:00',
      createdAt: '2024-01-02T09:00:00',
      avatar: 'https://ui-avatars.com/api/?name=Siti+Nurhaliza&background=10B981&color=fff'
    },
    {
      id: 3,
      name: 'Budi Santoso',
      email: 'budi.santoso@lab.com',
      phone: '081234567892',
      role: 'petugas',
      status: 'active',
      lastLogin: '2024-01-14T17:20:00',
      createdAt: '2024-01-03T10:00:00',
      avatar: 'https://ui-avatars.com/api/?name=Budi+Santoso&background=F59E0B&color=fff'
    },
    {
      id: 4,
      name: 'Maya Sari',
      email: 'maya.sari@lab.com',
      phone: '081234567893',
      role: 'user',
      status: 'inactive',
      lastLogin: '2024-01-10T14:15:00',
      createdAt: '2024-01-04T11:00:00',
      avatar: 'https://ui-avatars.com/api/?name=Maya+Sari&background=EF4444&color=fff'
    },
    {
      id: 5,
      name: 'Rudi Hermawan',
      email: 'rudi.hermawan@lab.com',
      phone: '081234567894',
      role: 'petugas',
      status: 'active',
      lastLogin: '2024-01-15T07:30:00',
      createdAt: '2024-01-05T12:00:00',
      avatar: 'https://ui-avatars.com/api/?name=Rudi+Hermawan&background=8B5CF6&color=fff'
    }
  ];

  const usersData = users || mockUsers;

  // Filter users
  const filteredUsers = usersData.filter(user => {
    const matchesSearch = 
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (user.phone && user.phone.includes(searchTerm));
    
    const matchesRole = roleFilter === 'all' || user.role === roleFilter;
    const matchesStatus = statusFilter === 'all' || user.status === statusFilter;
    
    return matchesSearch && matchesRole && matchesStatus;
  });

  const handleSearch = () => {
    // Implement search with backend
    router.get('/admin/users', {
      search: searchTerm,
      role: roleFilter !== 'all' ? roleFilter : undefined,
      status: statusFilter !== 'all' ? statusFilter : undefined
    }, {
      preserveState: true,
      preserveScroll: true
    });
  };

  const handleSelectUser = (userId: number) => {
    setSelectedUsers(prev => 
      prev.includes(userId) 
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const handleSelectAll = () => {
    if (selectedUsers.length === filteredUsers.length) {
      setSelectedUsers([]);
    } else {
      setSelectedUsers(filteredUsers.map(user => user.id));
    }
  };

  const handleDeleteUser = (user: User) => {
    setUserToDelete(user);
    setShowDeleteModal(true);
  };

  const confirmDelete = () => {
    if (userToDelete) {
      // Implement delete user
      router.delete(`/admin/users/${userToDelete.id}`, {
        onSuccess: () => {
          setShowDeleteModal(false);
          setUserToDelete(null);
        }
      });
    }
  };

  const handleBulkAction = (action: string) => {
    if (selectedUsers.length === 0) return;
    
    switch (action) {
      case 'activate':
        router.patch('/admin/users/bulk-activate', {
          userIds: selectedUsers
        });
        break;
      case 'deactivate':
        router.patch('/admin/users/bulk-deactivate', {
          userIds: selectedUsers
        });
        break;
      case 'delete':
        router.delete('/admin/users/bulk-delete', {
          data: { userIds: selectedUsers }
        });
        break;
    }
    setSelectedUsers([]);
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'admin':
        return <ShieldCheck className="h-4 w-4 text-red-600" />;
      case 'petugas':
        return <Shield className="h-4 w-4 text-blue-600" />;
      default:
        return <UsersIcon className="h-4 w-4 text-gray-600" />;
    }
  };

  const getRoleBadge = (role: string) => {
    const styles = {
      admin: 'bg-red-100 text-red-800',
      petugas: 'bg-blue-100 text-blue-800',
      user: 'bg-gray-100 text-gray-800'
    };
    
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${styles[role as keyof typeof styles]}`}>
        {getRoleIcon(role)}
        <span className="ml-1 capitalize">{role}</span>
      </span>
    );
  };

  const getStatusBadge = (status: string) => {
    return status === 'active' ? (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
        <CheckCircle className="h-3 w-3 mr-1" />
        Aktif
      </span>
    ) : (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
        <XCircle className="h-3 w-3 mr-1" />
        Nonaktif
      </span>
    );
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString('id-ID', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <AdminLayout 
      title="Manajemen Pengguna" 
      description="Kelola pengguna sistem antrian laboratorium"
      breadcrumbs={[
        { title: 'Dashboard', href: '/admin' },
        { title: 'Pengguna', href: '/admin/users' }
      ]}
    >
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Manajemen Pengguna
            </h1>
            <p className="text-gray-600 mt-1">
              Kelola pengguna sistem antrian laboratorium
            </p>
          </div>
          
          <div className="flex items-center space-x-4 mt-4 lg:mt-0">
            <button
              onClick={() => router.visit('/admin/users/create')}
              className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <UserPlus className="h-4 w-4 mr-2" />
              Tambah Pengguna
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Cari nama, email, atau telepon..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
            
            <div>
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">Semua Role</option>
                <option value="admin">Admin</option>
                <option value="petugas">Petugas</option>
                <option value="user">User</option>
              </select>
            </div>
            
            <div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">Semua Status</option>
                <option value="active">Aktif</option>
                <option value="inactive">Nonaktif</option>
              </select>
            </div>
          </div>
          
          <div className="flex items-center justify-between mt-4">
            <button
              onClick={handleSearch}
              className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Search className="h-4 w-4 mr-2" />
              Cari
            </button>
            
            {selectedUsers.length > 0 && (
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-600">
                  {selectedUsers.length} dipilih
                </span>
                <select
                  onChange={(e) => {
                    if (e.target.value) {
                      handleBulkAction(e.target.value);
                      e.target.value = '';
                    }
                  }}
                  className="border border-gray-300 rounded px-3 py-1 text-sm"
                >
                  <option value="">Aksi Massal</option>
                  <option value="activate">Aktifkan</option>
                  <option value="deactivate">Nonaktifkan</option>
                  <option value="delete">Hapus</option>
                </select>
              </div>
            )}
          </div>
        </div>

        {/* Users Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left">
                    <input
                      type="checkbox"
                      checked={selectedUsers.length === filteredUsers.length && filteredUsers.length > 0}
                      onChange={handleSelectAll}
                      className="rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
                    />
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Pengguna
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Role
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Login Terakhir
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Dibuat
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <input
                        type="checkbox"
                        checked={selectedUsers.includes(user.id)}
                        onChange={() => handleSelectUser(user.id)}
                        className="rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
                      />
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <img
                          src={user.avatar}
                          alt={user.name}
                          className="h-10 w-10 rounded-full"
                        />
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {user.name}
                          </div>
                          <div className="text-sm text-gray-500 flex items-center">
                            <Mail className="h-3 w-3 mr-1" />
                            {user.email}
                          </div>
                          {user.phone && (
                            <div className="text-sm text-gray-500 flex items-center">
                              <Phone className="h-3 w-3 mr-1" />
                              {user.phone}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {getRoleBadge(user.role)}
                    </td>
                    <td className="px-6 py-4">
                      {getStatusBadge(user.status)}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {user.lastLogin ? formatDateTime(user.lastLogin) : 'Belum pernah'}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {formatDateTime(user.createdAt)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => router.visit(`/admin/users/${user.id}`)}
                          className="text-blue-600 hover:text-blue-700"
                          title="Lihat Detail"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => router.visit(`/admin/users/${user.id}/edit`)}
                          className="text-yellow-600 hover:text-yellow-700"
                          title="Edit"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteUser(user)}
                          className="text-red-600 hover:text-red-700"
                          title="Hapus"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {filteredUsers.length === 0 && (
            <div className="text-center py-12">
              <UsersIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-lg font-medium text-gray-900 mb-2">
                Tidak ada pengguna ditemukan
              </p>
              <p className="text-gray-600">
                Coba ubah filter pencarian Anda atau tambah pengguna baru
              </p>
            </div>
          )}
        </div>

        {/* Pagination */}
        {pagination && (
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-700">
              Menampilkan {((pagination.current - 1) * pagination.perPage) + 1} sampai {Math.min(pagination.current * pagination.perPage, pagination.total)} dari {pagination.total} pengguna
            </div>
            <div className="flex items-center space-x-2">
              <button
                disabled={pagination.current === 1}
                className="px-3 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
              >
                Sebelumnya
              </button>
              <span className="px-3 py-2 bg-blue-600 text-white rounded-lg">
                {pagination.current}
              </span>
              <button
                disabled={pagination.current * pagination.perPage >= pagination.total}
                className="px-3 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
              >
                Selanjutnya
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && userToDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Konfirmasi Hapus Pengguna
            </h3>
            <p className="text-gray-600 mb-6">
              Apakah Anda yakin ingin menghapus pengguna <strong>{userToDelete.name}</strong>? 
              Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className="flex items-center justify-end space-x-4">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Batal
              </button>
              <button
                onClick={confirmDelete}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}