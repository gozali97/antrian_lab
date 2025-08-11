import { useState, useEffect, useCallback } from 'react';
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

  const dashboardStats = stats || { totalToday: 0, waiting: 0, inProgress: 0, completed: 0, myQueue: 0, avgServiceTime: 0 };
  const queueData = queues || [];
  const activeQueue = currentQueue || null;
  const counter = myCounter || 1;

  // Update current time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Auto refresh data with useCallback to prevent infinite loop
  const refreshData = useCallback(() => {
    router.reload({ only: ['queues', 'stats', 'currentQueue'] });
  }, []);

  useEffect(() => {
    if (!isAutoRefresh) return;

    const interval = setInterval(refreshData, 30000); // Refresh every 30 seconds

    return () => clearInterval(interval);
  }, [isAutoRefresh, refreshData]);

  const handleCallQueue = async (queueId: string) => {
    setIsCallActive(true);

    try {
      // Find the queue item to get patient info for voice announcement
      const queueItem = queueData.find(q => q.id === queueId);

      if (queueItem && isSoundEnabled) {
        // Use Google Text-to-Speech for voice announcement
        const announcement = `Nomor antrian ${queueItem.queue_number}, atas nama ${queueItem.patient_name}, silakan menuju ke counter ${counter}`;

        // Check if browser supports Speech Synthesis
        if ('speechSynthesis' in window) {
          const utterance = new SpeechSynthesisUtterance(announcement);
          utterance.lang = 'id-ID'; // Indonesian language
          utterance.rate = 0.8; // Slightly slower speech
          utterance.pitch = 1;
          utterance.volume = 1;

          // Try to use Indonesian voice if available
          const voices = speechSynthesis.getVoices();
          const indonesianVoice = voices.find(voice =>
            voice.lang.includes('id') || voice.name.includes('Indonesian')
          );

          if (indonesianVoice) {
            utterance.voice = indonesianVoice;
          }

          speechSynthesis.speak(utterance);
        }

        // Also play notification sound
        const audio = new Audio('/sounds/call-notification.mp3');
        audio.play().catch(console.error);
      }

      // Use Inertia router to call the queue
      router.post(`/antrian/${queueId}/panggil`, {
        petugas_id: user?.id,
        counter: counter
      }, {
        preserveState: true,
        preserveScroll: true,
        onSuccess: () => {
          // Refresh data to show updated status
          router.reload({ only: ['queues', 'stats', 'currentQueue'] });
        },
        onError: (errors) => {
          console.error('Error calling queue:', errors);
          alert('Gagal memanggil antrian');
        },
        onFinish: () => {
          setIsCallActive(false);
        }
      });
    } catch (error) {
      console.error('Error calling queue:', error);
      alert(`Gagal memanggil antrian: ${error instanceof Error ? error.message : 'Unknown error'}`);
      setIsCallActive(false);
    }
  };

  const handleStartService = (queueId: string) => {
    router.post(`/antrian/${queueId}/mulai-layanan`, {
      petugas_id: user?.id
    }, {
      preserveState: true,
      preserveScroll: true,
      onSuccess: () => {
        router.reload({ only: ['queues', 'stats', 'currentQueue'] });
      },
      onError: (errors) => {
        console.error('Failed to start service:', errors);
        alert('Gagal memulai layanan');
      }
    });
  };

  const handleCompleteService = (queueId: string) => {
    router.post(`/antrian/${queueId}/selesai-layanan`, {
      petugas_id: user?.id,
      catatan: ''
    }, {
      preserveState: true,
      preserveScroll: true,
      onSuccess: () => {
        router.reload({ only: ['queues', 'stats', 'currentQueue'] });
      },
      onError: (errors) => {
        console.error('Failed to complete service:', errors);
        alert('Gagal menyelesaikan layanan');
      }
    });
  };

  const handleSkipQueue = (queueId: string) => {
    router.post(`/antrian/${queueId}/batal`, {}, {
      preserveState: true,
      preserveScroll: true,
      onSuccess: () => {
        router.reload({ only: ['queues', 'stats', 'currentQueue'] });
      },
      onError: (errors) => {
        console.error('Failed to skip queue:', errors);
        alert('Gagal membatalkan antrian');
      }
    });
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
      <div className="space-y-8">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
            <div className="mb-4 lg:mb-0">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Dashboard Petugas
              </h2>
              <p className="text-gray-600 mb-1">
                Selamat datang, {user?.name || 'Petugas'}! Hari ini {formatDate(currentTime)}
              </p>
              <p className="text-sm text-gray-500">
                Counter: {counter} | Waktu: {formatTime(currentTime)}
              </p>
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
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-6">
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

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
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
