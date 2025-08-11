import { useState, useEffect } from 'react';
import { router } from '@inertiajs/react';
import {
  Search,
  RefreshCw,
  Volume2,
  VolumeX,
  Filter,
  Clock,
  Users,
  Activity,
  TrendingUp,
  Eye,
  Calendar,
  Wifi,
  WifiOff
} from 'lucide-react';
import PublicLayout from '@/layouts/PublicLayout';
import QueueCard from '@/components/QueueCard';
import StatusBadge from '@/components/StatusBadge';
import { useAntrianUpdates, useVoiceAnnouncements } from '@/services/websocket';
import { useVoice } from '@/services/voice';

// Define AntrianData interface locally
interface ApiAntrianData {
  id: number;
  nomor_antrian: string;
  nama: string;
  status: 'menunggu' | 'dipanggil' | 'sedang_dilayani' | 'selesai' | 'dibatalkan';
  waktu_daftar: string;
  waktu_panggil?: string;
  jenis_pemeriksaan?: {
    nama: string;
    estimasi_waktu?: number;
  };
  loket?: string;
}

// Use API types and extend for local display
interface AntrianData extends Omit<ApiAntrianData, 'nama' | 'nomor_antrian' | 'waktu_daftar' | 'waktu_panggil'> {
  nomorAntrian: string;
  namaPasien: string;
  jenisLab: string;
  waktuDaftar: string;
  estimasiWaktu?: string;
  status: 'menunggu' | 'dipanggil' | 'sedang_dilayani' | 'selesai' | 'dibatalkan';
  loket?: string;
  waktuPanggil?: string;
}

interface DashboardStats {
  totalAntrian: number;
  antrianMenunggu: number;
  antrianDilayani: number;
  rataRataWaktu: string;
}

interface DashboardAntrianProps {
  antrian?: AntrianData[];
  stats?: DashboardStats;
  currentQueue?: {
    loket1?: AntrianData;
    loket2?: AntrianData;
    loket3?: AntrianData;
  };
}

export default function DashboardAntrian({ antrian, stats, currentQueue }: DashboardAntrianProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [lastUpdate, setLastUpdate] = useState(new Date());
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [loading, setLoading] = useState(false);

  // WebSocket integration
  const { antrianList, statusData, isConnected, setAntrianList, setStatusData } = useAntrianUpdates();
  const { currentAnnouncement } = useVoiceAnnouncements();
  const { announcePatient, isSupported: voiceSupported } = useVoice();

  // Normalisasi status dari backend ke status UI
  const normalizeStatus = (status: string): 'menunggu' | 'dipanggil' | 'sedang_dilayani' | 'selesai' | 'dibatalkan' => {
    if (status === 'sedang_diperiksa') return 'sedang_dilayani';
    if (status === 'batal') return 'dibatalkan';
    if (status === 'dipanggil') return 'dipanggil';
    if (status === 'selesai') return 'selesai';
    return 'menunggu';
  };

  // Transform API data ke format lokal dengan status dinormalisasi
  const transformAntrianData = (apiData: ApiAntrianData[]): AntrianData[] => {
    return apiData.map(item => ({
      ...item,
      nomorAntrian: item.nomor_antrian,
      namaPasien: item.nama,
      jenisLab: item.jenis_pemeriksaan?.nama || 'Unknown',
      waktuDaftar: item.waktu_daftar,
      estimasiWaktu: item.jenis_pemeriksaan?.estimasi_waktu ? `${item.jenis_pemeriksaan.estimasi_waktu} menit` : undefined,
      status: normalizeStatus(item.status),
      waktuPanggil: item.waktu_panggil,
    }));
  };

  // Use real-time data or fallback to props
  const antrianDataRaw = antrianList.length > 0 ? antrianList : (antrian || []);
  const antrianData = transformAntrianData(antrianDataRaw as any);
  const statsData = statusData || stats || {
    totalAntrian: antrianData.length,
    antrianMenunggu: antrianData.filter(a => a.status === 'menunggu').length,
    antrianDilayani: antrianData.filter(a => a.status === 'sedang_dilayani').length,
    rataRataWaktu: '12 menit'
  };

  // Extract current queue dari data database (tanpa field loket: pakai top-3 aktif)
  const aktifSekarang = antrianData.filter(a => a.status === 'sedang_dilayani' || a.status === 'dipanggil');
  const currentQueueData = currentQueue || {
    loket1: aktifSekarang[0],
    loket2: aktifSekarang[1],
    loket3: aktifSekarang[2],
  };

  // Filter data
  const filteredAntrian = antrianData.filter(item => {
    const matchesSearch =
      item.namaPasien.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.nomorAntrian.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.jenisLab.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'all' || item.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Load initial data via Inertia reload (tanpa axios/fetch)
  useEffect(() => {
    const loadInitialData = () => {
      if (antrianList.length === 0) {
        setLoading(true);
        router.reload({
          only: ['antrian_aktif', 'total_menunggu', 'rata_rata_waktu'],
          onSuccess: (page: any) => {
            setAntrianList(page.props.antrian_aktif || []);
            const aktif = page.props.antrian_aktif || [];
            const total = aktif.length;
            const menunggu = aktif.filter((a: any) => a.status === 'menunggu').length;
            const dipanggil = aktif.filter((a: any) => a.status === 'dipanggil').length;
            const diperiksa = aktif.filter((a: any) => a.status === 'sedang_diperiksa' || a.status === 'sedang_dilayani').length;
            const selesai = aktif.filter((a: any) => a.status === 'selesai').length;
            const batal = aktif.filter((a: any) => a.status === 'batal' || a.status === 'dibatalkan').length;
            setStatusData({
              total_antrian: total,
              antrian_menunggu: menunggu,
              antrian_dipanggil: dipanggil,
              antrian_selesai: selesai,
              antrian_batal: batal,
              waktu_tunggu_rata_rata: page.props.rata_rata_waktu ?? 0,
              data: aktif,
              // Compatibility fields
              totalAntrian: total,
              antrianMenunggu: menunggu,
              antrianDilayani: diperiksa,
              rataRataWaktu: `${page.props.rata_rata_waktu} menit`,
            } as any);
            setLastUpdate(new Date());
            setLoading(false);
          },
          onError: (error: any) => {
            console.error('Failed to load initial data:', error);
            setLoading(false);
          },
          preserveUrl: true,
        });
      }
    };

    loadInitialData();
  }, [antrianList.length, setAntrianList, setStatusData]);

  // Auto refresh every 30 seconds (fallback when WebSocket is not connected)
  useEffect(() => {
    if (!autoRefresh || isConnected) return;

    const interval = setInterval(() => {
      setLastUpdate(new Date());
      router.reload({
        only: ['antrian_aktif', 'total_menunggu', 'rata_rata_waktu'],
        preserveUrl: true,
        onSuccess: (page: any) => {
          setAntrianList(page.props.antrian_aktif || []);
          const aktif = page.props.antrian_aktif || [];
          const total = aktif.length;
          const menunggu = aktif.filter((a: any) => a.status === 'menunggu').length;
          const dipanggil = aktif.filter((a: any) => a.status === 'dipanggil').length;
          const diperiksa = aktif.filter((a: any) => a.status === 'sedang_diperiksa' || a.status === 'sedang_dilayani').length;
          const selesai = aktif.filter((a: any) => a.status === 'selesai').length;
          const batal = aktif.filter((a: any) => a.status === 'batal' || a.status === 'dibatalkan').length;
          setStatusData({
            total_antrian: total,
            antrian_menunggu: menunggu,
            antrian_dipanggil: dipanggil,
            antrian_selesai: selesai,
            antrian_batal: batal,
            waktu_tunggu_rata_rata: page.props.rata_rata_waktu ?? 0,
            data: aktif,
            totalAntrian: total,
            antrianMenunggu: menunggu,
            antrianDilayani: diperiksa,
            rataRataWaktu: `${page.props.rata_rata_waktu} menit`,
          } as any);
        },
        onError: (error: any) => {
          console.error('Failed to refresh data:', error);
        },
      });
    }, 30000);

    return () => clearInterval(interval);
  }, [autoRefresh, isConnected, setAntrianList, setStatusData]);

  // Play sound notification for new calls
  useEffect(() => {
    if (soundEnabled && currentAnnouncement && voiceSupported) {
      // Voice announcement is handled by the WebSocket hook
      console.log('Playing voice announcement:', currentAnnouncement);
    }
  }, [currentAnnouncement, soundEnabled, voiceSupported]);

  // Hindari loop update tak terbatas: update lastUpdate hanya pada reload/refresh/websocket

  const handleRefresh = () => {
    setLoading(true);
    router.reload({
      only: ['antrian_aktif', 'total_menunggu', 'rata_rata_waktu'],
      preserveUrl: true,
      onSuccess: (page: any) => {
        setAntrianList(page.props.antrian_aktif || []);
        const aktif = page.props.antrian_aktif || [];
        const total = aktif.length;
        const menunggu = aktif.filter((a: any) => a.status === 'menunggu').length;
        const dipanggil = aktif.filter((a: any) => a.status === 'dipanggil').length;
        const diperiksa = aktif.filter((a: any) => a.status === 'sedang_diperiksa' || a.status === 'sedang_dilayani').length;
        const selesai = aktif.filter((a: any) => a.status === 'selesai').length;
        const batal = aktif.filter((a: any) => a.status === 'batal' || a.status === 'dibatalkan').length;
        setStatusData({
          total_antrian: total,
          antrian_menunggu: menunggu,
          antrian_dipanggil: dipanggil,
          antrian_selesai: selesai,
          antrian_batal: batal,
          waktu_tunggu_rata_rata: page.props.rata_rata_waktu ?? 0,
          data: aktif,
          totalAntrian: total,
          antrianMenunggu: menunggu,
          antrianDilayani: diperiksa,
          rataRataWaktu: `${page.props.rata_rata_waktu} menit`,
        } as any);
        setLastUpdate(new Date());
        setLoading(false);
      },
      onError: (error: any) => {
        console.error('Failed to refresh data:', error);
        setLoading(false);
      },
    });
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getQueuePosition = (nomorAntrian: string) => {
    const waitingQueues = antrianData
      .filter(item => item.status === 'menunggu')
      .sort((a, b) => new Date(a.waktuDaftar).getTime() - new Date(b.waktuDaftar).getTime());

    const position = waitingQueues.findIndex(item => item.nomorAntrian === nomorAntrian);
    return position >= 0 ? position + 1 : null;
  };

  return (
    <PublicLayout title="Dashboard Antrian" description="Monitor status antrian laboratorium secara real-time">
      <div className="min-h-screen py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Dashboard Antrian
              </h1>
              <p className="text-gray-600">
                Monitor status antrian laboratorium secara real-time
              </p>
            </div>

            <div className="flex items-center space-x-4 mt-4 lg:mt-0">
              {/* Connection Status */}
              <div className="flex items-center space-x-2">
                {isConnected ? (
                  <div className="flex items-center text-green-600">
                    <Wifi className="h-4 w-4 mr-1" />
                    <span className="text-sm">Live</span>
                  </div>
                ) : (
                  <div className="flex items-center text-red-600">
                    <WifiOff className="h-4 w-4 mr-1" />
                    <span className="text-sm">Offline</span>
                  </div>
                )}
              </div>

              <div className="text-sm text-gray-500">
                Update terakhir: {formatTime(lastUpdate.toISOString())}
              </div>

              <button
                onClick={() => setSoundEnabled(!soundEnabled)}
                className={`p-2 rounded-lg transition-colors ${
                  soundEnabled
                    ? 'bg-blue-100 text-blue-600 hover:bg-blue-200'
                    : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
                }`}
                title={soundEnabled ? 'Matikan suara' : 'Nyalakan suara'}
              >
                {soundEnabled ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
              </button>

              <button
                onClick={handleRefresh}
                disabled={loading}
                className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                {loading ? 'Loading...' : 'Refresh'}
              </button>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="bg-blue-100 p-3 rounded-lg">
                  <Users className="h-6 w-6 text-blue-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Antrian</p>
                  <p className="text-2xl font-bold text-gray-900">{statsData.totalAntrian}</p>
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
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="bg-green-100 p-3 rounded-lg">
                  <Activity className="h-6 w-6 text-green-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Dilayani</p>
                  <p className="text-2xl font-bold text-gray-900">{statsData.antrianDilayani}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="bg-purple-100 p-3 rounded-lg">
                  <TrendingUp className="h-6 w-6 text-purple-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Rata-rata Waktu</p>
                  <p className="text-2xl font-bold text-gray-900">{statsData.rataRataWaktu}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Current Queue Display */}
          <div className="bg-white rounded-lg shadow mb-8">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">Antrian Saat Ini</h2>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[1, 2, 3].map(loketNum => {
                  const queueData = currentQueueData[`loket${loketNum}` as keyof typeof currentQueueData];
                  return (
                    <div key={loketNum} className="text-center">
                      <div className="bg-gray-50 rounded-lg p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">
                          Loket {loketNum}
                        </h3>
                        {queueData ? (
                          <div className="space-y-3">
                            <div className="text-3xl font-bold text-blue-600">
                              #{queueData.nomorAntrian}
                            </div>
                            <div className="text-sm text-gray-600">
                              {queueData.namaPasien}
                            </div>
                            <div className="text-xs text-gray-500">
                              {queueData.jenisLab}
                            </div>
                            <StatusBadge status={queueData.status} size="sm" />
                            {queueData.waktuPanggil && (
                              <div className="text-xs text-gray-500">
                                Dipanggil: {formatTime(queueData.waktuPanggil)}
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="text-gray-400">
                            <div className="text-2xl mb-2">-</div>
                            <div className="text-sm">Tidak ada antrian</div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Search and Filter */}
          <div className="bg-white rounded-lg shadow mb-6">
            <div className="p-6">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Cari nomor antrian, nama pasien, atau jenis lab..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <Filter className="h-4 w-4 text-gray-400" />
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="all">Semua Status</option>
                    <option value="menunggu">Menunggu</option>
                    <option value="dipanggil">Dipanggil</option>
                    <option value="sedang_dilayani">Sedang Dilayani</option>
                    <option value="selesai">Selesai</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Queue List */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredAntrian.map((item) => {
              const position = getQueuePosition(item.nomorAntrian);
              return (
                <div key={item.id} className="relative">
                  <QueueCard
                    nomorAntrian={item.nomorAntrian}
                    namaPasien={item.namaPasien}
                    jenisLab={item.jenisLab}
                    waktuDaftar={item.waktuDaftar}
                    estimasiWaktu={item.estimasiWaktu}
                    status={item.status}
                    loket={item.loket}
                    onClick={() => {
                      // Handle queue detail view
                      console.log('View queue details:', item.id);
                    }}
                  />

                  {/* Queue Position Badge */}
                  {position && item.status === 'menunggu' && (
                    <div className="absolute -top-2 -right-2 bg-yellow-500 text-white text-xs font-bold rounded-full w-8 h-8 flex items-center justify-center">
                      {position}
                    </div>
                  )}

                  {/* Calling Animation */}
                  {item.status === 'dipanggil' && (
                    <div className="absolute inset-0 border-2 border-blue-500 rounded-lg animate-pulse" />
                  )}
                </div>
              );
            })}
          </div>

          {/* Empty State */}
          {filteredAntrian.length === 0 && (
            <div className="text-center py-12">
              <div className="text-gray-500 mb-4">
                <Calendar className="h-12 w-12 mx-auto mb-4" />
                <p className="text-lg font-medium">Tidak ada antrian ditemukan</p>
                <p className="text-sm">
                  {searchTerm || statusFilter !== 'all'
                    ? 'Coba ubah filter pencarian Anda'
                    : 'Belum ada antrian hari ini'
                  }
                </p>
              </div>
            </div>
          )}

          {/* Auto Refresh Toggle and Connection Info */}
          <div className="mt-8 text-center space-y-4">
            <label className="inline-flex items-center">
              <input
                type="checkbox"
                checked={autoRefresh}
                onChange={(e) => setAutoRefresh(e.target.checked)}
                className="rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
              />
              <span className="ml-2 text-sm text-gray-600">
                Refresh otomatis setiap 30 detik {!isConnected ? '(fallback mode)' : ''}
              </span>
            </label>

            {/* Connection Status Details */}
            <div className="text-xs text-gray-500">
              {isConnected ? (
                <span className="text-green-600">✓ Terhubung ke server real-time</span>
              ) : (
                <span className="text-yellow-600">⚠ Menggunakan mode polling (refresh manual)</span>
              )}
            </div>

            {/* Voice Status */}
            {voiceSupported && (
              <div className="text-xs text-gray-500">
                {soundEnabled ? (
                  <span className="text-blue-600">🔊 Notifikasi suara aktif</span>
                ) : (
                  <span className="text-gray-400">🔇 Notifikasi suara nonaktif</span>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
