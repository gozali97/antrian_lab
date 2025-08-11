import { useState, useEffect } from 'react';
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  RefreshCw,
  Search,
  Filter,
  Phone,
  User,
  Clock,
  AlertCircle,
  CheckCircle,
  SkipForward,
  Play,
  Pause,
  Settings,
  Bell,
  Wifi,
  WifiOff
} from 'lucide-react';
import PetugasLayout from '@/layouts/PetugasLayout';
import StatusBadge from '@/components/StatusBadge';
import { router } from '@inertiajs/react';
import { useWebSocket, useAntrianUpdates } from '@/services/websocket';
import { useVoice } from '@/services/voice';

// Define AntrianData interface locally
interface AntrianData {
  id: number;
  nomor_antrian: string;
  nama: string;
  no_hp: string;
  alamat: string;
  tanggal_lahir: string;
  jenis_pemeriksaan_id: number;
  status: string;
  waktu_daftar: string;
  waktu_panggil?: string;
  jenis_pemeriksaan?: {
    nama: string;
    estimasi_waktu?: number;
  };
}

// Use API types and extend for local display
interface QueueItem extends Omit<AntrianData, 'id' | 'nomor_antrian' | 'nama' | 'waktu_daftar'> {
  id: string;
  queue_number: string;
  patient_name: string;
  patient_phone: string;
  lab_type: string;
  registration_time: string;
  estimated_time: string;
  status: 'menunggu' | 'dipanggil' | 'sedang_dilayani' | 'selesai' | 'dibatalkan';
  counter?: number;
  call_count?: number;
  last_called?: string;
  notes?: string;
}

interface CallSettings {
  volume: number;
  repeatCount: number;
  intervalBetweenCalls: number;
  enableVoiceAnnouncement: boolean;
  language: 'id' | 'en';
  [key: string]: any;
}

interface PemanggilanProps {
  queues?: QueueItem[];
  myCounter?: number;
  callSettings?: CallSettings;
  user?: {
    id: string;
    name: string;
    role: string;
  };
}

export default function Pemanggilan({
  queues,
  myCounter,
  callSettings,
  user
}: PemanggilanProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isCallActive, setIsCallActive] = useState(false);
  const [currentCallingQueue, setCurrentCallingQueue] = useState<string | null>(null);
  const [isSoundEnabled, setIsSoundEnabled] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [loading, setLoading] = useState(false);
  const [settings, setSettings] = useState<CallSettings>({
    volume: 80,
    repeatCount: 3,
    intervalBetweenCalls: 5,
    enableVoiceAnnouncement: true,
    language: 'id'
  });

  // WebSocket and Voice integration
  const { isConnected } = useWebSocket();
  const { antrianList, setAntrianList } = useAntrianUpdates();
  const { announcePatient, isSupported: voiceSupported, updateConfig } = useVoice();

  // Transform API data to local format
  const transformQueueData = (apiData: AntrianData[]): QueueItem[] => {
    return apiData.map(item => ({
      ...item,
      id: item.id.toString(),
      queue_number: item.nomor_antrian,
      patient_name: item.nama,
      patient_phone: item.no_hp,
      lab_type: item.jenis_pemeriksaan?.nama || 'Unknown',
      registration_time: item.waktu_daftar,
      estimated_time: item.waktu_daftar, // You might want to calculate this
      status: item.status as 'menunggu' | 'dipanggil' | 'sedang_dilayani' | 'selesai' | 'dibatalkan',
      call_count: 0, // This should come from API
      last_called: item.waktu_panggil,
    }));
  };

  // Use real-time data or fallback to props
  const queueData = antrianList.length > 0 ? transformQueueData(antrianList) : (queues || []);
  const counter = myCounter || 1;
  const currentSettings = callSettings || settings;

  // Load initial data via Inertia reload
  useEffect(() => {
    const loadInitialData = () => {
      if (antrianList.length === 0) {
        setLoading(true);
        router.reload({
          only: ['queues'],
          preserveUrl: true,
          onSuccess: (page: any) => {
            if (page.props.queues) {
              // Transform server props to antrianList shape expected by hooks
              const list = (page.props.queues as any[]).map((q) => ({
                id: parseInt(q.id),
                nomor_antrian: q.nomor_antrian,
                nama: q.nama,
                no_hp: q.no_hp,
                alamat: q.alamat,
                tanggal_lahir: q.tanggal_lahir,
                jenis_pemeriksaan_id: q.jenis_pemeriksaan_id,
                status: q.status,
                waktu_daftar: q.waktu_daftar,
                waktu_panggil: q.waktu_panggil,
              }));
              setAntrianList(list);
            }
            setLoading(false);
          },
          onError: (error: any) => {
            console.error('Failed to load initial data:', error);
            setLoading(false);
          }
        });
      }
    };

    loadInitialData();
  }, [antrianList.length, setAntrianList]);

  // Update voice configuration when settings change
  useEffect(() => {
    updateConfig({
      volume: settings.volume / 100,
      language: settings.language === 'id' ? 'id-ID' : 'en-US',
    });
  }, [settings, updateConfig]);

  // Filter queues
  const filteredQueues = queueData.filter(queue => {
    const qNum = (queue.queue_number ?? '').toString().toLowerCase();
    const pName = (queue.patient_name ?? '').toString().toLowerCase();
    const search = (searchTerm ?? '').toString().toLowerCase();

    const matchesSearch = qNum.includes(search) || pName.includes(search);
    const matchesStatus = statusFilter === 'all' || (queue.status ?? '') === statusFilter;
    const matchesCounter = queue.counter === counter || !queue.counter;

    return matchesSearch && matchesStatus && matchesCounter;
  });

  // Auto refresh data
  useEffect(() => {
    const interval = setInterval(() => {
      router.reload({ only: ['queues'], preserveUrl: true });
    }, 15000); // Refresh every 15 seconds

    return () => clearInterval(interval);
  }, []);

  const handleCallQueue = (queueId: string, queueNumber: string) => {
    setIsCallActive(true);
    setCurrentCallingQueue(queueId);

    // Segera mainkan pengumuman suara seperti di Dashboard.tsx (tanpa menunggu response)
    try {
      const queueItem = queueData.find(q => q.id === queueId);
      if (queueItem && isSoundEnabled && currentSettings.enableVoiceAnnouncement) {
        const announcement = `Nomor antrian ${queueItem.queue_number}, atas nama ${queueItem.patient_name}, silakan menuju ke counter ${counter}`;

        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
          const utterance = new SpeechSynthesisUtterance(announcement);
          utterance.lang = currentSettings.language === 'id' ? 'id-ID' : 'en-US';
          utterance.rate = 0.9;
          utterance.pitch = 1;
          utterance.volume = Math.min(Math.max((settings.volume ?? 80) / 100, 0), 1);

          const voices = speechSynthesis.getVoices();
          const indoVoice = voices.find(v => v.lang.includes('id') || v.name.toLowerCase().includes('indones'));
          if (indoVoice) utterance.voice = indoVoice;

          speechSynthesis.cancel();
          speechSynthesis.speak(utterance);
        }

        // Nada notifikasi tambahan
        try {
          const audio = new Audio('/sounds/call-notification.mp3');
          audio.play().catch(() => {});
        } catch {}
      }
    } catch (e) {
      console.warn('Voice announcement failed:', e);
    }

    router.post(`/antrian/${queueId}/panggil`, {
      petugas_id: parseInt(user?.id || '1'),
      counter: counter.toString()
    }, {
      preserveState: true,
      preserveScroll: true,
      onSuccess: () => {
        // Update local state untuk feedback cepat (realtime tetap akan mensinkronkan)
        const updatedQueues = queueData.map(q =>
          q.id === queueId
            ? { ...q, status: 'dipanggil' as const, call_count: (q.call_count || 0) + 1, last_called: new Date().toISOString() }
            : q
        );

        setAntrianList(updatedQueues.map(q => ({
          id: parseInt(q.id),
          nomor_antrian: q.queue_number,
          nama: q.patient_name,
          no_hp: q.patient_phone,
          alamat: '',
          tanggal_lahir: '',
          jenis_pemeriksaan_id: 1,
          status: q.status as 'menunggu' | 'dipanggil' | 'sedang_dilayani' | 'selesai' | 'dibatalkan',
          waktu_daftar: q.registration_time,
          waktu_panggil: q.last_called,
        })));
      },
      onError: (error) => {
        console.error('Failed to call queue:', error);
      },
      onFinish: () => {
        setIsCallActive(false);
        setCurrentCallingQueue(null);
      }
    });
  };

  const playAnnouncement = async (queueNumber: string) => {
    return new Promise<void>((resolve) => {
      if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(
          `Nomor antrian ${queueNumber}, silakan menuju counter ${counter}`
        );
        utterance.lang = currentSettings.language === 'id' ? 'id-ID' : 'en-US';
        utterance.volume = currentSettings.volume / 100;
        utterance.onend = () => resolve();

        // Repeat the announcement
        let repeatCount = 0;
        const repeatAnnouncement = () => {
          if (repeatCount < currentSettings.repeatCount) {
            setTimeout(() => {
              speechSynthesis.speak(utterance);
              repeatCount++;
              if (repeatCount < currentSettings.repeatCount) {
                setTimeout(repeatAnnouncement, currentSettings.intervalBetweenCalls * 1000);
              }
            }, repeatCount === 0 ? 0 : currentSettings.intervalBetweenCalls * 1000);
          }
        };

        repeatAnnouncement();
      } else {
        // Fallback to audio file
        const audio = new Audio('/sounds/call-notification.mp3');
        audio.volume = currentSettings.volume / 100;
        audio.play().then(() => resolve()).catch(() => resolve());
      }
    });
  };

  const handleStartService = (queueId: string) => {
    router.post(`/antrian/${queueId}/mulai-layanan`, {}, {
      preserveState: true,
      onError: (error) => {
        console.error('Failed to start service:', error);
      }
    });
  };

  const handleSkipQueue = (queueId: string) => {
    router.post(`/antrian/${queueId}/batal`, {}, {
      preserveState: true,
      onError: (error) => {
        console.error('Failed to skip queue:', error);
      }
    });
  };

  const handleSaveSettings = () => {
    router.patch('/petugas/call-settings', settings, {
      preserveState: true,
      onSuccess: () => {
        setShowSettings(false);
      },
      onError: (error) => {
        console.error('Failed to save settings:', error);
      }
    });
  };

  const getNextQueue = () => {
    return filteredQueues.find(queue => queue.status === 'menunggu');
  };

  const getCallButtonText = (queue: QueueItem) => {
    if (currentCallingQueue === queue.id) {
      return 'Memanggil...';
    }
    if (queue.call_count && queue.call_count > 0) {
      return `Panggil Lagi (${queue.call_count}x)`;
    }
    return 'Panggil';
  };

  const getCallButtonColor = (queue: QueueItem) => {
    if (queue.status === 'dipanggil') {
      return 'bg-orange-600 hover:bg-orange-700';
    }
    return 'bg-blue-600 hover:bg-blue-700';
  };

  const nextQueue = getNextQueue();

  return (
    <PetugasLayout
      title="Pemanggilan Antrian"
      description="Sistem pemanggilan antrian laboratorium"
    >
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Pemanggilan Antrian
            </h1>
            <p className="text-gray-600 mt-1">
              Counter {counter} - Kelola pemanggilan antrian pasien
            </p>

            {/* Connection Status */}
            <div className="flex items-center space-x-4 mt-2">
              <div className={`flex items-center space-x-2 px-3 py-1 rounded-full text-sm ${
                isConnected
                  ? 'bg-green-100 text-green-700'
                  : 'bg-red-100 text-red-700'
              }`}>
                {isConnected ? <Wifi className="w-4 h-4" /> : <WifiOff className="w-4 h-4" />}
                <span>{isConnected ? 'Live' : 'Offline'}</span>
              </div>

              {voiceSupported && (
                <div className="flex items-center space-x-2 px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-700">
                  <Volume2 className="w-4 h-4" />
                  <span>Voice Ready</span>
                </div>
              )}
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
                <Volume2 className="h-4 w-4 mr-2" />
              ) : (
                <VolumeX className="h-4 w-4 mr-2" />
              )}
              {isSoundEnabled ? 'Suara On' : 'Suara Off'}
            </button>

            <button
              onClick={() => setShowSettings(!showSettings)}
              className="inline-flex items-center px-3 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm"
            >
              <Settings className="h-4 w-4 mr-2" />
              Pengaturan
            </button>

            <button
              onClick={() => router.reload()}
              disabled={loading}
              className={`inline-flex items-center px-3 py-2 rounded-lg transition-colors text-sm ${
                loading
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </div>

        {/* Settings Panel */}
        {showSettings && (
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Pengaturan Pemanggilan
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Volume Suara ({settings.volume}%)
                </label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={settings.volume}
                  onChange={(e) => setSettings(prev => ({ ...prev, volume: parseInt(e.target.value) }))}
                  className="w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Jumlah Pengulangan
                </label>
                <select
                  value={settings.repeatCount}
                  onChange={(e) => setSettings(prev => ({ ...prev, repeatCount: parseInt(e.target.value) }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value={1}>1x</option>
                  <option value={2}>2x</option>
                  <option value={3}>3x</option>
                  <option value={4}>4x</option>
                  <option value={5}>5x</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Interval Pengulangan (detik)
                </label>
                <select
                  value={settings.intervalBetweenCalls}
                  onChange={(e) => setSettings(prev => ({ ...prev, intervalBetweenCalls: parseInt(e.target.value) }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value={3}>3 detik</option>
                  <option value={5}>5 detik</option>
                  <option value={10}>10 detik</option>
                  <option value={15}>15 detik</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Bahasa Pengumuman
                </label>
                <select
                  value={settings.language}
                  onChange={(e) => setSettings(prev => ({ ...prev, language: e.target.value as 'id' | 'en' }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="id">Bahasa Indonesia</option>
                  <option value="en">English</option>
                </select>
              </div>

              <div className="flex items-center">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={settings.enableVoiceAnnouncement}
                    onChange={(e) => setSettings(prev => ({ ...prev, enableVoiceAnnouncement: e.target.checked }))}
                    className="rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50 mr-2"
                  />
                  <span className="text-sm text-gray-700">Aktifkan Pengumuman Suara</span>
                </label>
              </div>
            </div>

            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowSettings(false)}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Batal
              </button>
              <button
                onClick={handleSaveSettings}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Simpan
              </button>
            </div>
          </div>
        )}

        {/* Quick Call Next Queue */}
        {nextQueue && (
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg shadow-lg p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold mb-2">Antrian Selanjutnya</h3>
                <div className="flex items-center space-x-4">
                  <div className="text-3xl font-bold">{nextQueue.queue_number}</div>
                  <div>
                    <p className="font-medium">{nextQueue.patient_name}</p>
                    <p className="text-blue-100">{nextQueue.lab_type}</p>
                  </div>
                </div>
              </div>

              <button
                onClick={() => handleCallQueue(nextQueue.id, nextQueue.queue_number)}
                disabled={isCallActive}
                className="inline-flex items-center px-6 py-3 bg-white text-blue-600 rounded-lg hover:bg-blue-50 disabled:opacity-50 transition-colors font-medium"
              >
                {currentCallingQueue === nextQueue.id ? (
                  <RefreshCw className="h-5 w-5 mr-2 animate-spin" />
                ) : (
                  <Mic className="h-5 w-5 mr-2" />
                )}
                {getCallButtonText(nextQueue)}
              </button>
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-3 md:space-y-0">
            <div className="flex items-center space-x-3">
              <div className="relative">
                <Search className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Cari nomor antrian atau nama pasien..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent w-64"
                />
              </div>

              <div className="flex items-center space-x-2">
                <Filter className="h-5 w-5 text-gray-400" />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">Semua Status</option>
                  <option value="menunggu">Menunggu</option>
                  <option value="dipanggil">Dipanggil</option>
                  <option value="sedang_dilayani">Sedang Dilayani</option>
                </select>
              </div>
            </div>

            <div className="text-sm text-gray-600">
              Menampilkan {filteredQueues.length} antrian
            </div>
          </div>
        </div>

        {/* Queue List */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">
              Daftar Antrian Counter {counter}
            </h3>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Nomor Antrian
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Pasien
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Jenis Pemeriksaan
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Waktu
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredQueues.map((queue) => (
                  <tr key={queue.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="text-lg font-bold text-gray-900">
                          {queue.queue_number}
                        </div>
                        {queue.call_count && queue.call_count > 0 && (
                          <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                            {queue.call_count}x
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {queue.patient_name}
                        </div>
                        <div className="text-sm text-gray-500 flex items-center">
                          <Phone className="h-3 w-3 mr-1" />
                          {queue.patient_phone}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {queue.lab_type}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <StatusBadge status={queue.status} />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div className="flex items-center">
                        <Clock className="h-4 w-4 mr-1" />
                        {new Date(queue.registration_time).toLocaleTimeString('id-ID')}
                      </div>
                      {queue.last_called && (
                        <div className="text-xs text-gray-400 mt-1">
                          Dipanggil: {new Date(queue.last_called).toLocaleTimeString('id-ID')}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                      {queue.status === 'menunggu' && (
                        <button
                          onClick={() => handleCallQueue(queue.id, queue.queue_number)}
                          disabled={isCallActive || loading}
                          className={`inline-flex items-center px-3 py-1 rounded text-white text-xs font-medium transition-colors disabled:opacity-50 ${
                            getCallButtonColor(queue)
                          }`}
                        >
                          {currentCallingQueue === queue.id ? (
                            <RefreshCw className="h-3 w-3 mr-1 animate-spin" />
                          ) : (
                            <Mic className="h-3 w-3 mr-1" />
                          )}
                          {getCallButtonText(queue)}
                        </button>
                      )}

                      {queue.status === 'dipanggil' && (
                        <div className="flex space-x-1">
                          <button
                            onClick={() => handleCallQueue(queue.id, queue.queue_number)}
                            disabled={isCallActive || loading}
                            className="inline-flex items-center px-3 py-1 bg-orange-600 text-white rounded text-xs font-medium hover:bg-orange-700 transition-colors disabled:opacity-50"
                          >
                            {currentCallingQueue === queue.id ? (
                              <RefreshCw className="h-3 w-3 mr-1 animate-spin" />
                            ) : (
                              <Mic className="h-3 w-3 mr-1" />
                            )}
                            Panggil Lagi
                          </button>
                          <button
                            onClick={() => handleStartService(queue.id)}
                            className="inline-flex items-center px-3 py-1 bg-green-600 text-white rounded text-xs font-medium hover:bg-green-700 transition-colors"
                          >
                            <Play className="h-3 w-3 mr-1" />
                            Mulai
                          </button>
                          <button
                            onClick={() => handleSkipQueue(queue.id)}
                            className="inline-flex items-center px-3 py-1 border border-gray-300 text-gray-700 rounded text-xs font-medium hover:bg-gray-50 transition-colors"
                          >
                            <SkipForward className="h-3 w-3 mr-1" />
                            Skip
                          </button>
                        </div>
                      )}

                      {queue.status === 'sedang_dilayani' && (
                        <span className="inline-flex items-center px-3 py-1 bg-blue-100 text-blue-800 rounded text-xs font-medium">
                          <User className="h-3 w-3 mr-1" />
                          Sedang Dilayani
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredQueues.length === 0 && (
              <div className="text-center py-12">
                <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">Tidak ada antrian yang ditemukan</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </PetugasLayout>
  );
}
