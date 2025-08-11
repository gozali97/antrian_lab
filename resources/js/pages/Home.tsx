import { Link } from '@inertiajs/react';
import { 
  Clock, 
  Users, 
  Activity, 
  CheckCircle, 
  ArrowRight, 
  Phone, 
  MapPin, 
  Calendar,
  Stethoscope,
  Shield,
  Zap
} from 'lucide-react';
import PublicLayout from '@/layouts/PublicLayout';

interface HomeProps {
  stats?: {
    totalAntrian: number;
    antrianHariIni: number;
    rataRataWaktu: string;
    tingkatKepuasan: number;
  };
}

export default function Home({ stats }: HomeProps) {
  const defaultStats = {
    totalAntrian: 1250,
    antrianHariIni: 45,
    rataRataWaktu: '15 menit',
    tingkatKepuasan: 95
  };

  const currentStats = stats || defaultStats;

  const features = [
    {
      icon: Clock,
      title: 'Hemat Waktu',
      description: 'Daftar antrian online tanpa perlu datang ke lokasi terlebih dahulu'
    },
    {
      icon: Activity,
      title: 'Real-time Monitoring',
      description: 'Pantau status antrian Anda secara real-time melalui dashboard'
    },
    {
      icon: Shield,
      title: 'Aman & Terpercaya',
      description: 'Data pribadi Anda aman dengan sistem keamanan berlapis'
    },
    {
      icon: Zap,
      title: 'Proses Cepat',
      description: 'Pendaftaran hanya membutuhkan waktu kurang dari 2 menit'
    }
  ];

  const labServices = [
    {
      name: 'Hematologi',
      description: 'Pemeriksaan darah lengkap, hemoglobin, leukosit',
      estimasi: '10-15 menit',
      icon: '🩸'
    },
    {
      name: 'Kimia Klinik',
      description: 'Gula darah, kolesterol, fungsi hati, fungsi ginjal',
      estimasi: '15-20 menit',
      icon: '🧪'
    },
    {
      name: 'Mikrobiologi',
      description: 'Kultur bakteri, tes sensitivitas antibiotik',
      estimasi: '20-30 menit',
      icon: '🦠'
    },
    {
      name: 'Urinalisis',
      description: 'Pemeriksaan urin lengkap, protein, glukosa',
      estimasi: '5-10 menit',
      icon: '🥽'
    }
  ];

  return (
    <PublicLayout 
      title="Beranda" 
      description="Sistem antrian laboratorium online yang memudahkan pasien untuk mendaftar dan memantau antrian secara real-time"
    >
      {/* Hero Section */}
      <section className="relative py-20 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div>
              <h1 className="text-4xl lg:text-6xl font-bold text-gray-900 leading-tight">
                Antrian Lab
                <span className="text-blue-600"> Tanpa Ribet</span>
              </h1>
              <p className="mt-6 text-xl text-gray-600 leading-relaxed">
                Daftar antrian laboratorium secara online, pantau status real-time, 
                dan hemat waktu Anda. Sistem antrian modern untuk pelayanan yang lebih baik.
              </p>
              
              <div className="mt-8 flex flex-col sm:flex-row gap-4">
                <Link 
                  href="/daftar"
                  className="inline-flex items-center justify-center px-8 py-4 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors shadow-lg"
                >
                  <Calendar className="mr-2 h-5 w-5" />
                  Daftar Antrian Sekarang
                </Link>
                <Link 
                  href="/dashboard"
                  className="inline-flex items-center justify-center px-8 py-4 border-2 border-blue-600 text-blue-600 font-semibold rounded-lg hover:bg-blue-50 transition-colors"
                >
                  <Activity className="mr-2 h-5 w-5" />
                  Cek Status Antrian
                </Link>
              </div>

              {/* Quick Stats */}
              <div className="mt-12 grid grid-cols-2 gap-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-blue-600">{currentStats.antrianHariIni}</div>
                  <div className="text-sm text-gray-600">Antrian Hari Ini</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-green-600">{currentStats.rataRataWaktu}</div>
                  <div className="text-sm text-gray-600">Rata-rata Waktu</div>
                </div>
              </div>
            </div>

            {/* Right Content - Illustration */}
            <div className="relative">
              <div className="bg-gradient-to-br from-blue-100 to-indigo-200 rounded-2xl p-8 lg:p-12">
                <div className="text-center">
                  <div className="inline-flex items-center justify-center w-24 h-24 bg-blue-600 rounded-full mb-6">
                    <Stethoscope className="h-12 w-12 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-4">
                    Layanan 24/7
                  </h3>
                  <p className="text-gray-600 mb-6">
                    Sistem antrian online tersedia kapan saja untuk kemudahan Anda
                  </p>
                  <div className="flex items-center justify-center space-x-4 text-sm text-gray-500">
                    <div className="flex items-center">
                      <CheckCircle className="h-4 w-4 text-green-500 mr-1" />
                      <span>Mudah</span>
                    </div>
                    <div className="flex items-center">
                      <CheckCircle className="h-4 w-4 text-green-500 mr-1" />
                      <span>Cepat</span>
                    </div>
                    <div className="flex items-center">
                      <CheckCircle className="h-4 w-4 text-green-500 mr-1" />
                      <span>Aman</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              Mengapa Memilih Sistem Antrian Kami?
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Nikmati kemudahan dan kenyamanan dalam mengatur antrian laboratorium dengan fitur-fitur unggulan kami
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="text-center group">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-6 group-hover:bg-blue-200 transition-colors">
                  <feature.icon className="h-8 w-8 text-blue-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">
                  {feature.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Lab Services Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              Layanan Laboratorium
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Berbagai jenis pemeriksaan laboratorium dengan teknologi modern dan hasil yang akurat
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {labServices.map((service, index) => (
              <div key={index} className="bg-white rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow">
                <div className="text-4xl mb-4">{service.icon}</div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {service.name}
                </h3>
                <p className="text-gray-600 text-sm mb-4">
                  {service.description}
                </p>
                <div className="flex items-center text-sm text-blue-600">
                  <Clock className="h-4 w-4 mr-1" />
                  <span>{service.estimasi}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-blue-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-white mb-4">
              Dipercaya Ribuan Pasien
            </h2>
            <p className="text-xl text-blue-100">
              Statistik pelayanan kami yang terus meningkat
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="text-4xl lg:text-5xl font-bold text-white mb-2">
                {currentStats.totalAntrian.toLocaleString()}
              </div>
              <div className="text-blue-100">Total Antrian Dilayani</div>
            </div>
            <div className="text-center">
              <div className="text-4xl lg:text-5xl font-bold text-white mb-2">
                {currentStats.antrianHariIni}
              </div>
              <div className="text-blue-100">Antrian Hari Ini</div>
            </div>
            <div className="text-center">
              <div className="text-4xl lg:text-5xl font-bold text-white mb-2">
                {currentStats.rataRataWaktu}
              </div>
              <div className="text-blue-100">Rata-rata Waktu Tunggu</div>
            </div>
            <div className="text-center">
              <div className="text-4xl lg:text-5xl font-bold text-white mb-2">
                {currentStats.tingkatKepuasan}%
              </div>
              <div className="text-blue-100">Tingkat Kepuasan</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-6">
            Siap Memulai?
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            Daftar antrian sekarang dan rasakan kemudahan pelayanan laboratorium modern
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link 
              href="/daftar"
              className="inline-flex items-center justify-center px-8 py-4 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors shadow-lg"
            >
              Daftar Antrian
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
            <Link 
              href="/dashboard"
              className="inline-flex items-center justify-center px-8 py-4 border-2 border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition-colors"
            >
              Lihat Dashboard
            </Link>
          </div>

          {/* Contact Info */}
          <div className="mt-12 pt-8 border-t border-gray-200">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-gray-600">
              <div className="flex items-center justify-center md:justify-end">
                <Phone className="h-4 w-4 mr-2" />
                <span>(021) 123-4567</span>
              </div>
              <div className="flex items-center justify-center md:justify-start">
                <MapPin className="h-4 w-4 mr-2" />
                <span>Jl. Kesehatan No. 123, Jakarta</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}