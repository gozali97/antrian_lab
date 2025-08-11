import { useState } from 'react';
import { 
  Clock, 
  Search, 
  Filter, 
  Eye, 
  Edit, 
  Trash2, 
  Phone,
  Calendar,
  User,
  FileText,
  MoreHorizontal,
  RefreshCw,
  Download,
  Plus,
  Volume2
} from 'lucide-react';
import AdminLayout from '@/layouts/AdminLayout';
import StatusBadge from '@/components/StatusBadge';
import { AntrianTable } from '@/components/AntrianTable';
import { router } from '@inertiajs/react';

interface AntrianData {
  id: number;
  nomorAntrian: string;
  namaPasien: string;
  jenisLab: string;
  waktuDaftar: string;
  estimasiWaktu?: string;
  status: 'menunggu' | 'dipanggil' | 'sedang_dilayani' | 'selesai' | 'dibatalkan';
  loket?: string;
  waktuPanggil?: string;
  waktuSelesai?: string;
  petugas?: string;
  catatan?: string;
  telepon?: string;
}

interface AntrianStats {
  totalHariIni: number;
  menunggu: number;
  dilayani: number;
  selesai: number;
  dibatalkan: number;
  rataRataWaktu: string;
}

interface AntrianPageProps {
  antrian?: AntrianData[];
  stats?: AntrianStats;
  filters?: {
    search?: string;
    status?: string;
    jenisLab?: string;
    tanggal?: string;
  };
  pagination?: {
    current: number;
    total: number;
    perPage: number;
  };
}

export default function Antrian({ antrian, stats, filters, pagination }: AntrianPageProps) {
  const [searchTerm, setSearchTerm] = useState(filters?.search || '');
  const [statusFilter, setStatusFilter] = useState(filters?.status || 'all');
  const [jenisLabFilter, setJenisLabFilter] = useState(filters?.jenisLab || 'all');
  const [tanggalFilter, setTanggalFilter] = useState(filters?.tanggal || new Date().toISOString().split('T')[0]);
  const [selectedAntrian, setSelectedAntrian] = useState<number[]>([]);
  const [showCallModal, setShowCallModal] = useState(false);
  const [antrianToCall, setAntrianToCall] = useState<AntrianData | null>(null);
  const [selectedLoket, setSelectedLoket] = useState('1');

  // Mock data untuk demo
  const mockStats: AntrianStats = {
    totalHariIni: 156,
    menunggu: 23,
    dilayani: 8,
    selesai: 125,
    dibatalkan: 0,
    rataRataWaktu: '12 menit'
  };

  const mockAntrian: AntrianData[] = [
    {
      id: 1,
      nomorAntrian: 'A001',
      namaPasien: 'Ahmad Wijaya',
      jenisLab: 'Hematologi Lengkap',
      waktuDaftar: '2024-01-15T08:30:00',
      estimasiWaktu: '10 menit',
      status: 'sedang_dilayani',
      loket: '1',
      waktuPanggil: '2024-01-15T09:15:00',
      petugas: 'Dr. Siti',
      telepon: '081234567890'
    },
    {
      id: 2,
      nomorAntrian: 'A002',
      namaPasien: 'Siti Nurhaliza',
      jenisLab: 'Kimia Klinik',
      waktuDaftar: '2024-01-15T08:45:00',
      estimasiWaktu: '15 menit',
      status: 'dipanggil',
      loket: '2',
      waktuPanggil: '2024-01-15T09:20:00',
      petugas: 'Dr. Budi',
      telepon: '081234567891'
    },
    {
      id: 3,
      nomorAntrian: 'A003',
      namaPasien: 'Budi Santoso',
      jenisLab: 'Urinalisis',
      waktuDaftar: '2024-01-15T09:00:00',
      estimasiWaktu: '5 menit',
      status: 'menunggu',
      telepon: '081234567892'
    },
    {
      id: 4,
      nomorAntrian: 'A004',
      namaPasien: 'Maya Sari',
      jenisLab: 'Mikrobiologi',
      waktuDaftar: '2024-01-15T09:15:00',
      estimasiWaktu: '20 menit',
      status: 'menunggu',
      telepon: '081234567893'
    },
    {
      id: 5,
      nomorAntrian: 'A005',
      namaPasien: 'Rudi Hermawan',
      jenisLab: 'Hematologi Lengkap',
      waktuDaftar: '2024-01-15T09:30:00',
      estimasiWaktu: '10 menit',
      status: 'selesai',
      loket: '3',
      waktuPanggil: '2024-01-15T09:45:00',
      waktuSelesai: '2024-01-15T10:00:00',
      petugas: 'Dr. Ahmad',
      telepon: '081234567894'
    }
  ];

  const statsData = stats || mockStats;
  const antrianData = antrian || mockAntrian;

  // Filter antrian
  const filteredAntrian = antrianData.filter(item => {
    const matchesSearch = 
      item.namaPasien.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.nomorAntrian.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.jenisLab.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.telepon && item.telepon.includes(searchTerm));
    
    const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
    const matchesJenisLab = jenisLabFilter === 'all' || item.jenisLab === jenisLabFilter;
    
    // Filter by date
    const itemDate = new Date(item.waktuDaftar).toISOString().split('T')[0];
    const matchesDate = !tanggalFilter || itemDate === tanggalFilter;
    
    return matchesSearch && matchesStatus && matchesJenisLab && matchesDate;
  });

  const handleSearch = () => {
    router.get('/admin/antrian', {
      search: searchTerm,
      status: statusFilter !== 'all' ? statusFilter : undefined,
      jenisLab: jenisLabFilter !== 'all' ? jenisLabFilter : undefined,
      tanggal: tanggalFilter
    }, {
      preserveState: true,
      preserveScroll: true
    });
  };

  const handleCallAntrian = (antrianItem: AntrianData) => {
    setAntrianToCall(antrianItem);
    setShowCallModal(true);
  };

  const confirmCall = () => {
    if (antrianToCall) {
      router.patch(`/admin/antrian/${antrianToCall.id}/call`, {
        loket: selectedLoket
      }, {
        onSuccess: () => {
          setShowCallModal(false);
          setAntrianToCall(null);
        }
      });
    }
  };

  const handleStatusChange = (id: number, newStatus: string) => {
    router.patch(`/admin/antrian/${id}/status`, {
      status: newStatus
    });
  };

  const handleBulkAction = (action: string) => {
    if (selectedAntrian.length === 0) return;
    
    switch (action) {
      case 'call':
        router.patch('/admin/antrian/bulk-call', {
          antrianIds: selectedAntrian,
          loket: selectedLoket
        });
        break;
      case 'cancel':
        router.patch('/admin/antrian/bulk-cancel', {
          antrianIds: selectedAntrian
        });
        break;
      case 'delete':
        router.delete('/admin/antrian/bulk-delete', {
          data: { antrianIds: selectedAntrian }
        });
        break;
    }
    setSelectedAntrian([]);
  };

  const handleExport = () => {
    const params = new URLSearchParams({
      tanggal: tanggalFilter,
      ...(statusFilter !== 'all' && { status: statusFilter }),
      ...(jenisLabFilter !== 'all' && { jenisLab: jenisLabFilter }),
      ...(searchTerm && { search: searchTerm })
    });
    
    window.open(`/admin/antrian/export?${params.toString()}`, '_blank');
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

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getJenisLabOptions = () => {
    const uniqueJenisLab = [...new Set(antrianData.map(item => item.jenisLab))];
    return uniqueJenisLab;
  };

  return (
    <AdminLayout 
      title="Manajemen Antrian" 
      description="Kelola antrian laboratorium dan monitor status"
      breadcrumbs={[
        { title: 'Dashboard', href: '/admin' },
        { title: 'Antrian', href: '/admin/antrian' }
      ]}
    >
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Manajemen Antrian
            </h1>
            <p className="text-gray-600 mt-1">
              Kelola antrian laboratorium dan monitor status
            </p>
          </div>
          
          <div className="flex items-center space-x-4 mt-4 lg:mt-0">
            <button
              onClick={handleExport}
              className="inline-flex items-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Download className="h-4 w-4 mr-2" />
              Export
            </button>
            <button
              onClick={() => router.visit('/admin/antrian/create')}
              className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="h-4 w-4 mr-2" />
              Tambah Antrian
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
          <div className="bg-white rounded-lg shadow p-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-600">{statsData.totalHariIni}</p>
              <p className="text-sm text-gray-600">Total Hari Ini</p>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-yellow-600">{statsData.menunggu}</p>
              <p className="text-sm text-gray-600">Menunggu</p>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-600">{statsData.dilayani}</p>
              <p className="text-sm text-gray-600">Dilayani</p>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-green-600">{statsData.selesai}</p>
              <p className="text-sm text-gray-600">Selesai</p>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-red-600">{statsData.dibatalkan}</p>
              <p className="text-sm text-gray-600">Dibatalkan</p>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <div className="text-center">
              <p className="text-lg font-bold text-purple-600">{statsData.rataRataWaktu}</p>
              <p className="text-sm text-gray-600">Rata-rata</p>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="md:col-span-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Cari nomor antrian, nama, atau telepon..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
            
            <div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">Semua Status</option>
                <option value="menunggu">Menunggu</option>
                <option value="dipanggil">Dipanggil</option>
                <option value="sedang_dilayani">Sedang Dilayani</option>
                <option value="selesai">Selesai</option>
                <option value="dibatalkan">Dibatalkan</option>
              </select>
            </div>
            
            <div>
              <select
                value={jenisLabFilter}
                onChange={(e) => setJenisLabFilter(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">Semua Jenis Lab</option>
                {getJenisLabOptions().map(jenis => (
                  <option key={jenis} value={jenis}>{jenis}</option>
                ))}
              </select>
            </div>
            
            <div>
              <input
                type="date"
                value={tanggalFilter}
                onChange={(e) => setTanggalFilter(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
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
            
            {selectedAntrian.length > 0 && (
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-600">
                  {selectedAntrian.length} dipilih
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
                  <option value="call">Panggil</option>
                  <option value="cancel">Batalkan</option>
                  <option value="delete">Hapus</option>
                </select>
              </div>
            )}
          </div>
        </div>

        {/* Antrian Table */}
        <div className="bg-white rounded-lg shadow">
          <AntrianTable
            data={filteredAntrian}
            onView={(id) => router.visit(`/admin/antrian/${id}`)}
            onEdit={(id) => router.visit(`/admin/antrian/${id}/edit`)}
            onDelete={(id) => router.delete(`/admin/antrian/${id}`)}
            onCall={(item) => handleCallAntrian(item)}
            onStatusChange={handleStatusChange}
            selectedItems={selectedAntrian}
            onSelectionChange={setSelectedAntrian}
          />
        </div>

        {/* Pagination */}
        {pagination && (
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-700">
              Menampilkan {((pagination.current - 1) * pagination.perPage) + 1} sampai {Math.min(pagination.current * pagination.perPage, pagination.total)} dari {pagination.total} antrian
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

      {/* Call Antrian Modal */}
      {showCallModal && antrianToCall && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Panggil Antrian
            </h3>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-600">Nomor Antrian:</p>
                <p className="text-xl font-bold text-blue-600">#{antrianToCall.nomorAntrian}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Nama Pasien:</p>
                <p className="font-medium">{antrianToCall.namaPasien}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Jenis Lab:</p>
                <p className="font-medium">{antrianToCall.jenisLab}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Pilih Loket:
                </label>
                <select
                  value={selectedLoket}
                  onChange={(e) => setSelectedLoket(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="1">Loket 1</option>
                  <option value="2">Loket 2</option>
                  <option value="3">Loket 3</option>
                </select>
              </div>
            </div>
            <div className="flex items-center justify-end space-x-4 mt-6">
              <button
                onClick={() => setShowCallModal(false)}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Batal
              </button>
              <button
                onClick={confirmCall}
                className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Volume2 className="h-4 w-4 mr-2" />
                Panggil
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}