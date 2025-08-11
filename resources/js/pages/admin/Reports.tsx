import { useState } from 'react';
import { 
  FileText, 
  Download, 
  Calendar, 
  Filter, 
  BarChart3, 
  PieChart, 
  TrendingUp, 
  Users, 
  Clock, 
  Activity,
  RefreshCw,
  Eye,
  Printer,
  Mail
} from 'lucide-react';
import AdminLayout from '@/layouts/AdminLayout';
import { router } from '@inertiajs/react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart as RechartsPieChart, Pie, Cell, LineChart, Line } from 'recharts';

interface ReportData {
  id: string;
  name: string;
  description: string;
  type: 'daily' | 'weekly' | 'monthly' | 'yearly' | 'custom';
  category: 'queue' | 'user' | 'performance' | 'financial';
  lastGenerated?: string;
  size?: string;
}

interface QueueStats {
  date: string;
  total: number;
  completed: number;
  cancelled: number;
  avgWaitTime: number;
}

interface LabTypeStats {
  name: string;
  count: number;
  percentage: number;
  color: string;
}

interface ReportsPageProps {
  reports?: ReportData[];
  queueStats?: QueueStats[];
  labTypeStats?: LabTypeStats[];
  success?: string;
  errors?: Record<string, string>;
}

export default function Reports({ 
  reports, 
  queueStats, 
  labTypeStats,
  success,
  errors 
}: ReportsPageProps) {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedPeriod, setSelectedPeriod] = useState('7days');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [dateRange, setDateRange] = useState({
    start: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0]
  });
  const [isGenerating, setIsGenerating] = useState<string | null>(null);

  // Mock data untuk demo
  const mockReports: ReportData[] = [
    {
      id: '1',
      name: 'Laporan Antrian Harian',
      description: 'Ringkasan aktivitas antrian per hari',
      type: 'daily',
      category: 'queue',
      lastGenerated: '2024-01-15 09:30:00',
      size: '2.3 MB'
    },
    {
      id: '2',
      name: 'Laporan Kinerja Petugas',
      description: 'Analisis kinerja dan produktivitas petugas',
      type: 'weekly',
      category: 'performance',
      lastGenerated: '2024-01-14 16:45:00',
      size: '1.8 MB'
    },
    {
      id: '3',
      name: 'Laporan Pendapatan Bulanan',
      description: 'Ringkasan pendapatan dan transaksi bulanan',
      type: 'monthly',
      category: 'financial',
      lastGenerated: '2024-01-01 08:00:00',
      size: '5.2 MB'
    },
    {
      id: '4',
      name: 'Laporan Aktivitas User',
      description: 'Analisis aktivitas dan engagement user',
      type: 'weekly',
      category: 'user',
      lastGenerated: '2024-01-13 14:20:00',
      size: '3.1 MB'
    }
  ];

  const mockQueueStats: QueueStats[] = [
    { date: '2024-01-08', total: 45, completed: 42, cancelled: 3, avgWaitTime: 12 },
    { date: '2024-01-09', total: 52, completed: 48, cancelled: 4, avgWaitTime: 15 },
    { date: '2024-01-10', total: 38, completed: 36, cancelled: 2, avgWaitTime: 10 },
    { date: '2024-01-11', total: 61, completed: 58, cancelled: 3, avgWaitTime: 18 },
    { date: '2024-01-12', total: 47, completed: 44, cancelled: 3, avgWaitTime: 13 },
    { date: '2024-01-13', total: 55, completed: 52, cancelled: 3, avgWaitTime: 16 },
    { date: '2024-01-14', total: 49, completed: 46, cancelled: 3, avgWaitTime: 14 }
  ];

  const mockLabTypeStats: LabTypeStats[] = [
    { name: 'Darah Lengkap', count: 125, percentage: 35, color: '#3B82F6' },
    { name: 'Urine Lengkap', count: 89, percentage: 25, color: '#10B981' },
    { name: 'Kimia Darah', count: 71, percentage: 20, color: '#F59E0B' },
    { name: 'Mikrobiologi', count: 43, percentage: 12, color: '#EF4444' },
    { name: 'Lainnya', count: 29, percentage: 8, color: '#8B5CF6' }
  ];

  const reportData = reports || mockReports;
  const statsData = queueStats || mockQueueStats;
  const labData = labTypeStats || mockLabTypeStats;

  const handleGenerateReport = async (reportId: string) => {
    setIsGenerating(reportId);
    
    try {
      await router.post(`/admin/reports/${reportId}/generate`, {
        period: selectedPeriod,
        dateRange: dateRange
      });
    } finally {
      setIsGenerating(null);
    }
  };

  const handleDownloadReport = async (reportId: string) => {
    try {
      window.open(`/admin/reports/${reportId}/download`, '_blank');
    } catch (error) {
      console.error('Download failed:', error);
    }
  };

  const handleEmailReport = async (reportId: string) => {
    try {
      await router.post(`/admin/reports/${reportId}/email`);
    } catch (error) {
      console.error('Email failed:', error);
    }
  };

  const filteredReports = reportData.filter(report => 
    selectedCategory === 'all' || report.category === selectedCategory
  );

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'reports', label: 'Laporan', icon: FileText },
    { id: 'analytics', label: 'Analitik', icon: TrendingUp }
  ];

  const categories = [
    { value: 'all', label: 'Semua Kategori' },
    { value: 'queue', label: 'Antrian' },
    { value: 'user', label: 'User' },
    { value: 'performance', label: 'Kinerja' },
    { value: 'financial', label: 'Keuangan' }
  ];

  const periods = [
    { value: '7days', label: '7 Hari Terakhir' },
    { value: '30days', label: '30 Hari Terakhir' },
    { value: '3months', label: '3 Bulan Terakhir' },
    { value: 'custom', label: 'Custom Range' }
  ];

  const getTypeLabel = (type: string) => {
    const labels = {
      daily: 'Harian',
      weekly: 'Mingguan', 
      monthly: 'Bulanan',
      yearly: 'Tahunan',
      custom: 'Custom'
    };
    return labels[type as keyof typeof labels] || type;
  };

  const getCategoryLabel = (category: string) => {
    const labels = {
      queue: 'Antrian',
      user: 'User',
      performance: 'Kinerja',
      financial: 'Keuangan'
    };
    return labels[category as keyof typeof labels] || category;
  };

  const getCategoryColor = (category: string) => {
    const colors = {
      queue: 'bg-blue-100 text-blue-800',
      user: 'bg-green-100 text-green-800',
      performance: 'bg-yellow-100 text-yellow-800',
      financial: 'bg-purple-100 text-purple-800'
    };
    return colors[category as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  return (
    <AdminLayout 
      title="Laporan & Analitik" 
      description="Laporan komprehensif dan analitik sistem antrian laboratorium"
      breadcrumbs={[
        { title: 'Dashboard', href: '/admin' },
        { title: 'Laporan', href: '/admin/reports' }
      ]}
    >
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Laporan & Analitik
            </h1>
            <p className="text-gray-600 mt-1">
              Laporan komprehensif dan analitik sistem antrian laboratorium
            </p>
          </div>
          
          <div className="flex items-center space-x-3 mt-4 lg:mt-0">
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {periods.map((period) => (
                <option key={period.value} value={period.value}>
                  {period.label}
                </option>
              ))}
            </select>
            
            {selectedPeriod === 'custom' && (
              <div className="flex items-center space-x-2">
                <input
                  type="date"
                  value={dateRange.start}
                  onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
                  className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <span className="text-gray-500">-</span>
                <input
                  type="date"
                  value={dateRange.end}
                  onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
                  className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar Tabs */}
          <div className="lg:col-span-1">
            <nav className="space-y-1">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                      activeTab === tab.id
                        ? 'bg-blue-100 text-blue-700 border border-blue-200'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                  >
                    <Icon className="h-4 w-4 mr-3" />
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Content */}
          <div className="lg:col-span-3">
            {/* Overview Tab */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <Activity className="h-6 w-6 text-blue-600" />
                      </div>
                      <div className="ml-4">
                        <p className="text-sm font-medium text-gray-600">Total Antrian</p>
                        <p className="text-2xl font-bold text-gray-900">347</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center">
                      <div className="p-2 bg-green-100 rounded-lg">
                        <Users className="h-6 w-6 text-green-600" />
                      </div>
                      <div className="ml-4">
                        <p className="text-sm font-medium text-gray-600">Rata-rata Harian</p>
                        <p className="text-2xl font-bold text-gray-900">49.6</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center">
                      <div className="p-2 bg-yellow-100 rounded-lg">
                        <Clock className="h-6 w-6 text-yellow-600" />
                      </div>
                      <div className="ml-4">
                        <p className="text-sm font-medium text-gray-600">Waktu Tunggu</p>
                        <p className="text-2xl font-bold text-gray-900">14.2m</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center">
                      <div className="p-2 bg-purple-100 rounded-lg">
                        <TrendingUp className="h-6 w-6 text-purple-600" />
                      </div>
                      <div className="ml-4">
                        <p className="text-sm font-medium text-gray-600">Tingkat Selesai</p>
                        <p className="text-2xl font-bold text-gray-900">94.2%</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Charts */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Queue Trends */}
                  <div className="bg-white rounded-lg shadow p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                      Tren Antrian (7 Hari Terakhir)
                    </h3>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={statsData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis 
                          dataKey="date" 
                          tickFormatter={(value: any) => new Date(value).toLocaleDateString('id-ID', { month: 'short', day: 'numeric' })}
                        />
                        <YAxis />
                        <Tooltip 
                          labelFormatter={(value: any) => new Date(value).toLocaleDateString('id-ID')}
                        />
                        <Bar dataKey="completed" fill="#10B981" name="Selesai" />
                        <Bar dataKey="cancelled" fill="#EF4444" name="Dibatalkan" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Lab Type Distribution */}
                  <div className="bg-white rounded-lg shadow p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                      Distribusi Jenis Pemeriksaan
                    </h3>
                    <ResponsiveContainer width="100%" height={300}>
                      <RechartsPieChart>
                        <Pie
                          data={labData}
                          cx="50%"
                          cy="50%"
                          outerRadius={100}
                          dataKey="count"
                          label={({ name, percentage }: any) => `${name} (${percentage}%)`}
                        >
                          {labData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </RechartsPieChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Average Wait Time Trend */}
                <div className="bg-white rounded-lg shadow p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    Tren Waktu Tunggu Rata-rata
                  </h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={statsData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis 
                        dataKey="date" 
                        tickFormatter={(value: any) => new Date(value).toLocaleDateString('id-ID', { month: 'short', day: 'numeric' })}
                      />
                      <YAxis />
                      <Tooltip 
                        labelFormatter={(value: any) => new Date(value).toLocaleDateString('id-ID')}
                        formatter={(value: any) => [`${value} menit`, 'Waktu Tunggu']}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="avgWaitTime" 
                        stroke="#3B82F6" 
                        strokeWidth={2}
                        dot={{ fill: '#3B82F6' }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {/* Reports Tab */}
            {activeTab === 'reports' && (
              <div className="space-y-6">
                {/* Filters */}
                <div className="bg-white rounded-lg shadow p-4">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-3 md:space-y-0">
                    <div className="flex items-center space-x-3">
                      <Filter className="h-5 w-5 text-gray-400" />
                      <select
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                        className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        {categories.map((category) => (
                          <option key={category.value} value={category.value}>
                            {category.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Reports List */}
                <div className="bg-white rounded-lg shadow overflow-hidden">
                  <div className="px-6 py-4 border-b border-gray-200">
                    <h3 className="text-lg font-semibold text-gray-900">
                      Daftar Laporan
                    </h3>
                  </div>
                  
                  <div className="divide-y divide-gray-200">
                    {filteredReports.map((report) => (
                      <div key={report.id} className="p-6 hover:bg-gray-50 transition-colors">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-3 mb-2">
                              <h4 className="text-lg font-medium text-gray-900">
                                {report.name}
                              </h4>
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                getCategoryColor(report.category)
                              }`}>
                                {getCategoryLabel(report.category)}
                              </span>
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                                {getTypeLabel(report.type)}
                              </span>
                            </div>
                            <p className="text-gray-600 mb-2">{report.description}</p>
                            <div className="flex items-center space-x-4 text-sm text-gray-500">
                              {report.lastGenerated && (
                                <span>
                                  Terakhir dibuat: {new Date(report.lastGenerated).toLocaleString('id-ID')}
                                </span>
                              )}
                              {report.size && (
                                <span>Ukuran: {report.size}</span>
                              )}
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-2">
                            <button
                              onClick={() => handleGenerateReport(report.id)}
                              disabled={isGenerating === report.id}
                              className="inline-flex items-center px-3 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 transition-colors text-sm"
                            >
                              {isGenerating === report.id ? (
                                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                              ) : (
                                <RefreshCw className="h-4 w-4 mr-2" />
                              )}
                              Generate
                            </button>
                            
                            <button
                              onClick={() => handleDownloadReport(report.id)}
                              className="inline-flex items-center px-3 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm"
                            >
                              <Download className="h-4 w-4 mr-2" />
                              Download
                            </button>
                            
                            <button
                              onClick={() => handleEmailReport(report.id)}
                              className="inline-flex items-center px-3 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm"
                            >
                              <Mail className="h-4 w-4 mr-2" />
                              Email
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Analytics Tab */}
            {activeTab === 'analytics' && (
              <div className="space-y-6">
                <div className="bg-white rounded-lg shadow p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    Analitik Mendalam
                  </h3>
                  <p className="text-gray-600 mb-6">
                    Fitur analitik mendalam akan tersedia dalam versi mendatang.
                  </p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div className="border border-gray-200 rounded-lg p-4 text-center">
                      <BarChart3 className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                      <h4 className="font-medium text-gray-900 mb-1">Prediksi Antrian</h4>
                      <p className="text-sm text-gray-600">Prediksi jumlah antrian berdasarkan data historis</p>
                    </div>
                    
                    <div className="border border-gray-200 rounded-lg p-4 text-center">
                      <TrendingUp className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                      <h4 className="font-medium text-gray-900 mb-1">Analisis Tren</h4>
                      <p className="text-sm text-gray-600">Analisis tren dan pola antrian laboratorium</p>
                    </div>
                    
                    <div className="border border-gray-200 rounded-lg p-4 text-center">
                      <PieChart className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                      <h4 className="font-medium text-gray-900 mb-1">Segmentasi User</h4>
                      <p className="text-sm text-gray-600">Segmentasi dan profiling pengguna sistem</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}