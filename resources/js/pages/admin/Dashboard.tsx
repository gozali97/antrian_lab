import { useState, useEffect } from 'react';
import { 
  Users, 
  Clock, 
  Activity, 
  TrendingUp, 
  Calendar,
  BarChart3,
  PieChart,
  RefreshCw,
  Download,
  Filter,
  Eye,
  AlertCircle,
  CheckCircle
} from 'lucide-react';
import AdminLayout from '@/layouts/AdminLayout';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  Area,
  AreaChart
} from 'recharts';

interface DashboardStats {
  totalAntrian: number;
  antrianMenunggu: number;
  antrianDilayani: number;
  antrianSelesai: number;
  rataRataWaktu: string;
  totalPasien: number;
  peningkatanHarian: number;
}

interface ChartData {
  name: string;
  antrian: number;
  selesai: number;
  waktuRata: number;
}

interface LabTypeData {
  name: string;
  value: number;
  color: string;
}

interface RecentActivity {
  id: number;
  type: 'daftar' | 'panggil' | 'selesai' | 'batal';
  message: string;
  time: string;
  user?: string;
}

interface AdminDashboardProps {
  stats?: DashboardStats;
  chartData?: ChartData[];
  labTypeData?: LabTypeData[];
  recentActivity?: RecentActivity[];
}

export default function AdminDashboard({ 
  stats, 
  chartData, 
  labTypeData, 
  recentActivity 
}: AdminDashboardProps) {
  const [selectedPeriod, setSelectedPeriod] = useState('today');
  const [isLoading, setIsLoading] = useState(false);
  const [lastUpdate, setLastUpdate] = useState(new Date());

  // Mock data untuk demo
  const mockStats: DashboardStats = {
    totalAntrian: 156,
    antrianMenunggu: 23,
    antrianDilayani: 8,
    antrianSelesai: 125,
    rataRataWaktu: '12 menit',
    totalPasien: 89,
    peningkatanHarian: 15.2
  };

  const mockChartData: ChartData[] = [
    { name: '08:00', antrian: 12, selesai: 10, waktuRata: 8 },
    { name: '09:00', antrian: 25, selesai: 22, waktuRata: 12 },
    { name: '10:00', antrian: 18, selesai: 16, waktuRata: 15 },
    { name: '11:00', antrian: 22, selesai: 20, waktuRata: 10 },
    { name: '12:00', antrian: 8, selesai: 7, waktuRata: 14 },
    { name: '13:00', antrian: 15, selesai: 13, waktuRata: 11 },
    { name: '14:00', antrian: 28, selesai: 25, waktuRata: 13 },
    { name: '15:00', antrian: 20, selesai: 18, waktuRata: 9 },
    { name: '16:00', antrian: 8, selesai: 8, waktuRata: 16 }
  ];

  const mockLabTypeData: LabTypeData[] = [
    { name: 'Hematologi', value: 45, color: '#3B82F6' },
    { name: 'Kimia Klinik', value: 32, color: '#10B981' },
    { name: 'Urinalisis', value: 28, color: '#F59E0B' },
    { name: 'Mikrobiologi', value: 18, color: '#EF4444' },
    { name: 'Imunologi', value: 12, color: '#8B5CF6' },
    { name: 'Lainnya', value: 21, color: '#6B7280' }
  ];

  const mockRecentActivity: RecentActivity[] = [
    {
      id: 1,
      type: 'daftar',
      message: 'Pasien baru mendaftar antrian A156',
      time: '2 menit yang lalu',
      user: 'Ahmad Wijaya'
    },
    {
      id: 2,
      type: 'panggil',
      message: 'Antrian A155 dipanggil ke loket 2',
      time: '5 menit yang lalu',
      user: 'Dr. Siti'
    },
    {
      id: 3,
      type: 'selesai',
      message: 'Pemeriksaan A154 selesai',
      time: '8 menit yang lalu',
      user: 'Dr. Budi'
    },
    {
      id: 4,
      type: 'batal',
      message: 'Antrian A153 dibatalkan',
      time: '12 menit yang lalu',
      user: 'Admin'
    },
    {
      id: 5,
      type: 'daftar',
      message: 'Pasien baru mendaftar antrian A152',
      time: '15 menit yang lalu',
      user: 'Maya Sari'
    }
  ];

  const statsData = stats || mockStats;
  const chartDataArray = chartData || mockChartData;
  const labTypeDataArray = labTypeData || mockLabTypeData;
  const recentActivityArray = recentActivity || mockRecentActivity;

  const handleRefresh = async () => {
    setIsLoading(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    setLastUpdate(new Date());
    setIsLoading(false);
  };

  const handleExport = () => {
    // Implement export functionality
    console.log('Exporting dashboard data...');
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'daftar':
        return <Users className="h-4 w-4 text-blue-600" />;
      case 'panggil':
        return <Activity className="h-4 w-4 text-yellow-600" />;
      case 'selesai':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'batal':
        return <AlertCircle className="h-4 w-4 text-red-600" />;
      default:
        return <Clock className="h-4 w-4 text-gray-600" />;
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <AdminLayout 
      title="Dashboard Admin" 
      description="Overview dan statistik sistem antrian laboratorium"
      breadcrumbs={[
        { title: 'Dashboard', href: '/admin' }
      ]}
    >
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Dashboard Admin
            </h1>
            <p className="text-gray-600 mt-1">
              Overview dan statistik sistem antrian laboratorium
            </p>
          </div>
          
          <div className="flex items-center space-x-4 mt-4 lg:mt-0">
            <div className="text-sm text-gray-500">
              Update terakhir: {formatTime(lastUpdate)}
            </div>
            
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="today">Hari Ini</option>
              <option value="week">Minggu Ini</option>
              <option value="month">Bulan Ini</option>
              <option value="year">Tahun Ini</option>
            </select>
            
            <button
              onClick={handleRefresh}
              disabled={isLoading}
              className="inline-flex items-center px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors text-sm"
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            
            <button
              onClick={handleExport}
              className="inline-flex items-center px-3 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm"
            >
              <Download className="h-4 w-4 mr-2" />
              Export
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="bg-blue-100 p-3 rounded-lg">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Antrian</p>
                <p className="text-2xl font-bold text-gray-900">{statsData.totalAntrian}</p>
                <p className="text-xs text-green-600 mt-1">
                  +{statsData.peningkatanHarian}% dari kemarin
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="bg-yellow-100 p-3 rounded-lg">
                <Clock className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Menunggu</p>
                <p className="text-2xl font-bold text-gray-900">{statsData.antrianMenunggu}</p>
                <p className="text-xs text-gray-500 mt-1">
                  Rata-rata: {statsData.rataRataWaktu}
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="bg-green-100 p-3 rounded-lg">
                <Activity className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Sedang Dilayani</p>
                <p className="text-2xl font-bold text-gray-900">{statsData.antrianDilayani}</p>
                <p className="text-xs text-blue-600 mt-1">
                  {statsData.totalPasien} pasien unik
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="bg-purple-100 p-3 rounded-lg">
                <TrendingUp className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Selesai</p>
                <p className="text-2xl font-bold text-gray-900">{statsData.antrianSelesai}</p>
                <p className="text-xs text-green-600 mt-1">
                  {Math.round((statsData.antrianSelesai / statsData.totalAntrian) * 100)}% completion rate
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Antrian per Jam */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">
                Antrian per Jam
              </h3>
              <BarChart3 className="h-5 w-5 text-gray-400" />
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={chartDataArray}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Area 
                  type="monotone" 
                  dataKey="antrian" 
                  stackId="1" 
                  stroke="#3B82F6" 
                  fill="#3B82F6" 
                  fillOpacity={0.6}
                  name="Total Antrian"
                />
                <Area 
                  type="monotone" 
                  dataKey="selesai" 
                  stackId="2" 
                  stroke="#10B981" 
                  fill="#10B981" 
                  fillOpacity={0.6}
                  name="Selesai"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Distribusi Jenis Lab */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">
                Distribusi Jenis Lab
              </h3>
              <PieChart className="h-5 w-5 text-gray-400" />
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <RechartsPieChart>
                <Pie
                  data={labTypeDataArray}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }: any) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {labTypeDataArray.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </RechartsPieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Waktu Rata-rata dan Aktivitas Terbaru */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Waktu Rata-rata Chart */}
          <div className="lg:col-span-2 bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">
                Waktu Rata-rata Pelayanan
              </h3>
              <Clock className="h-5 w-5 text-gray-400" />
            </div>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={chartDataArray}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis label={{ value: 'Menit', angle: -90, position: 'insideLeft' }} />
                <Tooltip formatter={(value: any) => [`${value} menit`, 'Waktu Rata-rata']} />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="waktuRata" 
                  stroke="#F59E0B" 
                  strokeWidth={3}
                  dot={{ fill: '#F59E0B', strokeWidth: 2, r: 4 }}
                  name="Waktu Rata-rata (menit)"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Aktivitas Terbaru */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">
                Aktivitas Terbaru
              </h3>
              <Activity className="h-5 w-5 text-gray-400" />
            </div>
            <div className="space-y-4 max-h-64 overflow-y-auto">
              {recentActivityArray.map((activity) => (
                <div key={activity.id} className="flex items-start space-x-3">
                  <div className="flex-shrink-0 mt-1">
                    {getActivityIcon(activity.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-900">
                      {activity.message}
                    </p>
                    {activity.user && (
                      <p className="text-xs text-gray-500">
                        oleh {activity.user}
                      </p>
                    )}
                    <p className="text-xs text-gray-400 mt-1">
                      {activity.time}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-4 border-t border-gray-200">
              <button className="text-sm text-blue-600 hover:text-blue-700 font-medium">
                Lihat semua aktivitas
              </button>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Aksi Cepat
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <button className="flex items-center justify-center px-4 py-3 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors">
              <Users className="h-5 w-5 mr-2" />
              Kelola Pengguna
            </button>
            <button className="flex items-center justify-center px-4 py-3 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors">
              <Activity className="h-5 w-5 mr-2" />
              Monitor Antrian
            </button>
            <button className="flex items-center justify-center px-4 py-3 bg-yellow-50 text-yellow-700 rounded-lg hover:bg-yellow-100 transition-colors">
              <BarChart3 className="h-5 w-5 mr-2" />
              Lihat Laporan
            </button>
            <button className="flex items-center justify-center px-4 py-3 bg-purple-50 text-purple-700 rounded-lg hover:bg-purple-100 transition-colors">
              <Calendar className="h-5 w-5 mr-2" />
              Pengaturan
            </button>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}