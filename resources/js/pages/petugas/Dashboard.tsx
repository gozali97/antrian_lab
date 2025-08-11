import { useState, useEffect } from 'react';
import { 
  Activity, 
  Clock, 
  Users, 
  CheckCircle, 
  AlertCircle, 
  Mic, 
  MicOff, 
  RefreshCw, 
  Bell, 
  BellOff,
  Play,
  Pause,
  SkipForward,
  User,
  Calendar,
  Timer
} from 'lucide-react';
import PetugasLayout from '@/layouts/PetugasLayout';
import QueueCard from '@/components/QueueCard';
import StatusBadge from '@/components/StatusBadge';
import { router } from '@inertiajs/react';

interface QueueItem {
  id: string;
  queue_number: string;
  patient_name: string;
  patient_phone: string;
  lab_type: string;
  registration_time: string;
  estimated_time: string;
  status: 'menunggu' | 'dipanggil' | 'sedang_dilayani' | 'selesai' | 'dibatalkan';
  counter?: number;
  notes?: string;
}

interface DashboardStats {
  totalToday: number;
  waiting: number;
  inProgress: number;
  completed: number;
  myQueue: number;
  avgServiceTime: number;
}

interface PetugasDashboardProps {
  queues?: QueueItem[];
  stats?: DashboardStats;
  currentQueue?: QueueItem;
  myCounter?: number;
  user?: {
    id: string;
    name: string;
    role: string;
  };
}

export default function PetugasDashboard({ 
  queues, 
  stats, 
  currentQueue,
  myCounter,
  user 
}: PetugasDashboardProps) {
  const [isAutoRefresh, setIsAutoRefresh] = useState(true);
  const [isSoundEnabled, setIsSoundEnabled] = useState(true);
  const [isCallActive, setIsCallActive] = useState(false);
  const [selectedQueue, setSelectedQueue] = useState<QueueItem | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Mock data untuk demo
  const mockStats: DashboardStats = {
    totalToday: 47,
    waiting: 12,
    inProgress: 3,
    completed: 32,
    myQueue: 8,
    avgServiceTime: 12
  };

  const mockQueues: QueueItem[] = [
    {
      id: '1',
      queue_number: 'A001',
      patient_name: 'Ahmad Wijaya',
      patient_phone: '081234567890',
      lab_type: 'Darah Lengkap',
      registration_time: '2024-01-15 08:30:00',
      estimated_time: '2024-01-15 09:00:00',
      status: 'menunggu',
      counter: 1
    },
    {
      id: '2',
      queue_number: 'A002',
      patient_name: 'Siti Nurhaliza',
      patient_phone: '081234567891',
      lab_type: 'Urine Lengkap',
      registration_time: '2024-01-15 08:45:00',
      estimated_time: '2024-01-15 09:15:00',
      status: 'dipanggil',
      counter: 1
    },
    {
      id: '3',
      queue_number: 'A003',
      patient_name: 'Budi Santoso',
      patient_phone: '081234567892',
      lab_type: 'Kimia Darah',
      registration_time: '2024-01-15 09:00:00',
      estimated_time: '2024-01-15 09:30:00',
      status: 'sedang_dilayani',
      counter: 1
    },
    {
      id: '4',
      queue_number: 'A004',
      patient_name: 'Dewi Lestari',
      patient_phone: '081234567893',
      lab_type: 'Mikrobiologi',
      registration_time: '2024-01-15 09:15:00',
      estimated_time: '2024-01-15 09:45:00',
      status: 'menunggu',
      counter: 1
    },
    {
      id: '5',
      queue_number: 'A005',
      patient_name: 'Eko Prasetyo',
      patient_phone: '081234567894',
      lab_type: 'Darah Lengkap',
      registration_time: '2024-01-15 09:30:00',
      estimated_time: '2024-01-15 10:00:00',
      status: 'menunggu',
      counter: 1
    }
  ];

  const mockCurrentQueue: QueueItem = {
    id: '3',
    queue_number: 'A003',
    patient_name: 'Budi Santoso',
    patient_phone: '081234567892',
    lab_type: 'Kimia Darah',
    registration_time: '2024-01-15 09:00:00',
    estimated_time: '2024-01-15 09:30:00',
    status: 'sedang_dilayani',
    counter: 1
  };

  const dashboardStats = stats || mockStats;
  const queueData = queues || mockQueues;
  const activeQueue = currentQueue || mockCurrentQueue;
  const counter = myCounter || 1;

  // Update current time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Auto refresh data
  useEffect(() => {
    if (!isAutoRefresh) return;

    const interval = setInterval(() => {
      router.reload({ only: ['queues', 'stats', 'currentQueue'] });
    }, 30000); // Refresh every 30 seconds

    return () => clearInterval(interval);
  }, [isAutoRefresh]);

  const handleCallQueue = async (queueId: string) => {
    setIsCallActive(true);
    
    try {
      await router.patch(`/petugas/queue/${queueId}/call`, {
        counter: counter
      });
      
      if (isSoundEnabled) {
        // Play call sound
        const audio = new Audio('/sounds/call-notification.mp3');
        audio.play().catch(console.error);
      }
    } finally {
      setIsCallActive(false);
    }
  };

  const handleStartService = async (queueId: string) => {
    try {
      await router.patch(`/petugas/queue/${queueId}/start`);
    } catch (error) {
      console.error('Failed to start service:', error);
    }
  };

  const handleCompleteService = async (queueId: string) => {
    try {
      await router.patch(`/petugas/queue/${queueId}/complete`);
    } catch (error) {
      console.error('Failed to complete service:', error);
    }
  };

  const handleSkipQueue = async (queueId: string) => {
    try {
      await router.patch(`/petugas/queue/${queueId}/skip`);
    } catch (error) {
      console.error('Failed to skip queue:', error);
    }
  };

  const getNextQueue = () => {
    return queueData.find(queue => 
      queue.status === 'menunggu' && 
      (queue.counter === counter || !queue.counter)
    );
  };

  const getMyQueues = () => {
    return queueData.filter(queue => 
      queue.counter === counter && 
      ['menunggu', 'dipanggil', 'sedang_dilayani'].includes(queue.status)
    );
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('id-ID', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const nextQueue = getNextQueue();
  const myQueues = getMyQueues();

  return (
    <PetugasLayout 
      title="Dashboard Petugas" 
      description="Panel kontrol untuk petugas laboratorium"
    >
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Dashboard Petugas
            </h1>
            <div className="flex items-center space-x-4 mt-2 text-sm text-gray-600">
              <div className="flex items-center">
                <Calendar className="h-4 w-4 mr-1" />
                {formatDate(currentTime)}
              </div>
              <div className="flex items-center">
                <Timer className="h-4 w-4 mr-1" />
                {formatTime(currentTime)}
              </div>
              <div className="flex items-center">
                <User className="h-4 w-4 mr-1" />
                Counter {counter}
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-3 mt-4 lg:mt-0">
            <button
              onClick={() => setIsSoundEnabled(!isSoundEnabled)}
              className={`inline-flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                isSoundEnabled
                  ? 'bg-green-100 text-green-700 hover:bg-green-200'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {isSoundEnabled ? (
                <Bell className="h-4 w-4 mr-2" />
              ) : (
                <BellOff className="h-4 w-4 mr-2" />
              )}
              {isSoundEnabled ? 'Suara On' : 'Suara Off'}
            </button>
            
            <button
              onClick={() => setIsAutoRefresh(!isAutoRefresh)}
              className={`inline-flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                isAutoRefresh
                  ? 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${isAutoRefresh ? 'animate-spin' : ''}`} />
              Auto Refresh
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Activity className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Hari Ini</p>
                <p className="text-2xl font-bold text-gray-900">{dashboardStats.totalToday}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <Clock className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Menunggu</p>
                <p className="text-2xl font-bold text-gray-900">{dashboardStats.waiting}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-orange-100 rounded-lg">
                <Users className="h-6 w-6 text-orange-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Sedang Dilayani</p>
                <p className="text-2xl font-bold text-gray-900">{dashboardStats.inProgress}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Selesai</p>
                <p className="text-2xl font-bold text-gray-900">{dashboardStats.completed}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 rounded-lg">
                <User className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Antrian Saya</p>
                <p className="text-2xl font-bold text-gray-900">{dashboardStats.myQueue}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-indigo-100 rounded-lg">
                <Timer className="h-6 w-6 text-indigo-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Rata-rata</p>
                <p className="text-2xl font-bold text-gray-900">{dashboardStats.avgServiceTime}m</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Current Queue */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">
                  Antrian Aktif
                </h3>
              </div>
              
              <div className="p-6">
                {activeQueue ? (
                  <div className="space-y-4">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-blue-600 mb-2">
                        {activeQueue.queue_number}
                      </div>
                      <StatusBadge status={activeQueue.status} size="lg" />
                    </div>
                    
                    <div className="space-y-3">
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Nama Pasien</label>
                        <p className="text-gray-900">{activeQueue.patient_name}</p>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Jenis Pemeriksaan</label>
                        <p className="text-gray-900">{activeQueue.lab_type}</p>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Waktu Daftar</label>
                        <p className="text-gray-900">
                          {new Date(activeQueue.registration_time).toLocaleTimeString('id-ID')}
                        </p>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      {activeQueue.status === 'dipanggil' && (
                        <button
                          onClick={() => handleStartService(activeQueue.id)}
                          className="w-full inline-flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                        >
                          <Play className="h-4 w-4 mr-2" />
                          Mulai Layanan
                        </button>
                      )}
                      
                      {activeQueue.status === 'sedang_dilayani' && (
                        <button
                          onClick={() => handleCompleteService(activeQueue.id)}
                          className="w-full inline-flex items-center justify-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                        >
                          <CheckCircle className="h-4 w-4 mr-2" />
                          Selesai
                        </button>
                      )}
                      
                      <button
                        onClick={() => handleSkipQueue(activeQueue.id)}
                        className="w-full inline-flex items-center justify-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        <SkipForward className="h-4 w-4 mr-2" />
                        Skip
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500">Tidak ada antrian aktif</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Next Queue */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">
                  Antrian Selanjutnya
                </h3>
              </div>
              
              <div className="p-6">
                {nextQueue ? (
                  <div className="space-y-4">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-gray-600 mb-2">
                        {nextQueue.queue_number}
                      </div>
                      <StatusBadge status={nextQueue.status} size="lg" />
                    </div>
                    
                    <div className="space-y-3">
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Nama Pasien</label>
                        <p className="text-gray-900">{nextQueue.patient_name}</p>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Jenis Pemeriksaan</label>
                        <p className="text-gray-900">{nextQueue.lab_type}</p>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Estimasi Waktu</label>
                        <p className="text-gray-900">
                          {new Date(nextQueue.estimated_time).toLocaleTimeString('id-ID')}
                        </p>
                      </div>
                    </div>
                    
                    <button
                      onClick={() => handleCallQueue(nextQueue.id)}
                      disabled={isCallActive}
                      className="w-full inline-flex items-center justify-center px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:opacity-50 transition-colors"
                    >
                      {isCallActive ? (
                        <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      ) : (
                        <Mic className="h-4 w-4 mr-2" />
                      )}
                      Panggil
                    </button>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500">Tidak ada antrian menunggu</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">
                  Aksi Cepat
                </h3>
              </div>
              
              <div className="p-6 space-y-3">
                <button
                  onClick={() => router.visit('/petugas/pemanggilan')}
                  className="w-full inline-flex items-center justify-center px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Mic className="h-5 w-5 mr-2" />
                  Pemanggilan
                </button>
                
                <button
                  onClick={() => router.visit('/petugas/input-hasil')}
                  className="w-full inline-flex items-center justify-center px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  <CheckCircle className="h-5 w-5 mr-2" />
                  Input Hasil
                </button>
                
                <button
                  onClick={() => router.reload()}
                  className="w-full inline-flex items-center justify-center px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <RefreshCw className="h-5 w-5 mr-2" />
                  Refresh Data
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* My Queues */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">
              Antrian Counter {counter}
            </h3>
          </div>
          
          <div className="p-6">
            {myQueues.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {myQueues.map((queue) => (
                  <QueueCard
                    key={queue.id}
                    nomorAntrian={queue.queue_number}
                    namaPasien={queue.patient_name}
                    jenisLab={queue.lab_type}
                    waktuDaftar={queue.registration_time}
                    estimasiWaktu={queue.estimated_time}
                    status={queue.status}
                    loket={queue.counter?.toString()}
                    onClick={() => {
                      // Handle queue card click
                    }}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">Tidak ada antrian untuk counter ini</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </PetugasLayout>
  );
}