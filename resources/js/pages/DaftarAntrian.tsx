import { useState } from 'react';
import { useForm } from '@inertiajs/react';
import {
  ChevronLeft,
  ChevronRight,
  User,
  Calendar,
  Stethoscope,
  CheckCircle,
  AlertCircle,
  Clock,
} from 'lucide-react';
import PublicLayout from '@/layouts/PublicLayout';

interface JenisPemeriksaan {
  id: number;
  nama: string;
  deskripsi: string;
  estimasi_waktu: number;
  harga: number;
  persyaratan?: string;
}

interface DaftarAntrianProps {
  jenisPemeriksaan?: JenisPemeriksaan[];
}

interface AntrianFormData {
  nik: string;
  nama: string;
  no_hp: string;
  tanggal_lahir: string;
  jenis_kelamin: 'L' | 'P' | '';
  alamat: string;
  jenis_pemeriksaan_id: number | null | '';
  keluhan?: string;
  [key: string]: any;
}

const steps = [
  { id: 1, title: 'Data Pasien', description: 'Informasi pribadi pasien' },
  { id: 2, title: 'Jenis Pemeriksaan', description: 'Pilih jenis pemeriksaan lab' },
  { id: 3, title: 'Konfirmasi', description: 'Review dan konfirmasi data' }
];

export default function DaftarAntrian({ jenisPemeriksaan }: DaftarAntrianProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const { data, setData, post, processing } = useForm<AntrianFormData>({
    nik: '',
    nama: '',
    no_hp: '',
    tanggal_lahir: '',
    jenis_kelamin: '',
    alamat: '',
    jenis_pemeriksaan_id: null,
    keluhan: ''
  });

  // Mock data jika tidak ada dari props
  const defaultJenisPemeriksaan: JenisPemeriksaan[] = [
    {
      id: 1,
      nama: 'Hematologi Lengkap',
      deskripsi: 'Pemeriksaan darah lengkap termasuk hemoglobin, leukosit, trombosit',
      estimasi_waktu: 15,
      harga: 75000,
      persyaratan: 'Puasa 8-12 jam'
    },
    {
      id: 2,
      nama: 'Kimia Klinik',
      deskripsi: 'Gula darah, kolesterol, fungsi hati, fungsi ginjal',
      estimasi_waktu: 20,
      harga: 150000,
      persyaratan: 'Puasa 10-12 jam'
    },
    {
      id: 3,
      nama: 'Urinalisis',
      deskripsi: 'Pemeriksaan urin lengkap, protein, glukosa, sedimen',
      estimasi_waktu: 10,
      harga: 50000
    },
    {
      id: 4,
      nama: 'Mikrobiologi',
      deskripsi: 'Kultur bakteri dan tes sensitivitas antibiotik',
      estimasi_waktu: 30,
      harga: 200000
    }
  ];

  const jenisLab = (jenisPemeriksaan && jenisPemeriksaan.length > 0)
    ? jenisPemeriksaan
    : defaultJenisPemeriksaan;
  const selectedLab = jenisLab.find(lab => lab.id === data.jenis_pemeriksaan_id);

  const validateStep = (step: number): boolean => {
    const newErrors: Record<string, string> = {};

    if (step === 1) {
      if (!data.nik.trim()) newErrors.nik = 'NIK wajib diisi';
      if (!/^\d{16}$/.test(data.nik)) newErrors.nik = 'NIK harus 16 digit angka';
      if (!data.nama.trim()) newErrors.nama = 'Nama pasien wajib diisi';
      if (!data.no_hp.trim()) newErrors.no_hp = 'Nomor HP wajib diisi';
      if (!data.tanggal_lahir) newErrors.tanggal_lahir = 'Tanggal lahir wajib diisi';
      if (!data.jenis_kelamin) newErrors.jenis_kelamin = 'Jenis kelamin wajib dipilih';
      if (!data.alamat.trim()) newErrors.alamat = 'Alamat wajib diisi';

      // Validate phone number format
      if (data.no_hp && !/^[0-9+\-\s()]+$/.test(data.no_hp)) {
        newErrors.no_hp = 'Format nomor HP tidak valid';
      }
    }

    if (step === 2) {
      if (!data.jenis_pemeriksaan_id) newErrors.jenis_pemeriksaan_id = 'Jenis pemeriksaan wajib dipilih';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const nextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, steps.length));
    }
  };

  const prevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateStep(currentStep)) {
      post('/antrian', {
        onSuccess: () => {
          // Will redirect to print page
        },
        onError: (errors) => {
          setErrors(errors);
        }
      });
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  return (
    <PublicLayout title="Daftar Antrian" description="Daftar antrian laboratorium online">
      <div className="min-h-screen py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Daftar Antrian Laboratorium
            </h1>
            <p className="text-gray-600">
              Lengkapi formulir berikut untuk mendaftar antrian
            </p>
          </div>

          {/* Progress Steps */}
          <div className="mb-8">
            <div className="flex items-center justify-center">
              {steps.map((step, index) => (
                <div key={step.id} className="flex items-center">
                  <div className={`
                    flex items-center justify-center w-10 h-10 rounded-full border-2 transition-colors
                    ${currentStep >= step.id
                      ? 'bg-blue-600 border-blue-600 text-white'
                      : 'border-gray-300 text-gray-500'
                    }
                  `}>
                    {currentStep > step.id ? (
                      <CheckCircle className="h-6 w-6" />
                    ) : (
                      <span className="text-sm font-medium">{step.id}</span>
                    )}
                  </div>

                  <div className="ml-3 hidden sm:block">
                    <div className={`text-sm font-medium ${
                      currentStep >= step.id ? 'text-blue-600' : 'text-gray-500'
                    }`}>
                      {step.title}
                    </div>
                    <div className="text-xs text-gray-500">{step.description}</div>
                  </div>

                  {index < steps.length - 1 && (
                    <div className={`
                      w-12 h-0.5 mx-4 transition-colors
                      ${currentStep > step.id ? 'bg-blue-600' : 'bg-gray-300'}
                    `} />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Form */}
          <div className="bg-white rounded-lg shadow-lg p-6 lg:p-8">
            <form onSubmit={handleSubmit}>
              {/* Step 1: Data Pasien */}
              {currentStep === 1 && (
                <div className="space-y-6">
                  <div className="flex items-center mb-6">
                    <User className="h-6 w-6 text-blue-600 mr-3" />
                    <h2 className="text-xl font-semibold text-gray-900">Data Pasien</h2>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        NIK (16 digit) *
                      </label>
                      <input
                        type="text"
                        value={data.nik}
                        onChange={(e) => {
                          const cleaned = e.target.value.replace(/[^0-9]/g, '');
                          setData((prev: AntrianFormData) => ({ ...prev, nik: cleaned }));
                        }}
                        maxLength={16}
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                          errors.nik ? 'border-red-500' : 'border-gray-300'
                        }`}
                        placeholder="Masukkan NIK 16 digit"
                      />
                      {errors.nik && (
                        <p className="mt-1 text-sm text-red-600">{errors.nik}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Nama Lengkap *
                      </label>
                      <input
                        type="text"
                        value={data.nama}
                        onChange={(e) => setData((prev: AntrianFormData) => ({ ...prev, nama: e.target.value }))}
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                          errors.nama ? 'border-red-500' : 'border-gray-300'
                        }`}
                        placeholder="Masukkan nama lengkap"
                      />
                      {errors.nama && (
                        <p className="mt-1 text-sm text-red-600">{errors.nama}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Nomor HP *
                      </label>
                      <input
                        type="tel"
                        value={data.no_hp}
                        onChange={(e) => setData((prev: AntrianFormData) => ({ ...prev, no_hp: e.target.value }))}
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                          errors.no_hp ? 'border-red-500' : 'border-gray-300'
                        }`}
                        placeholder="08xxxxxxxxxx"
                      />
                      {errors.no_hp && (
                        <p className="mt-1 text-sm text-red-600">{errors.no_hp}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Tanggal Lahir *
                      </label>
                      <input
                        type="date"
                        value={data.tanggal_lahir}
                        onChange={(e) => setData((prev: AntrianFormData) => ({ ...prev, tanggal_lahir: e.target.value }))}
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                          errors.tanggal_lahir ? 'border-red-500' : 'border-gray-300'
                        }`}
                      />
                      {errors.tanggal_lahir && (
                        <p className="mt-1 text-sm text-red-600">{errors.tanggal_lahir}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Jenis Kelamin *
                      </label>
                      <select
                        value={data.jenis_kelamin}
                        onChange={(e) => setData((prev: AntrianFormData) => ({ ...prev, jenis_kelamin: e.target.value as 'L' | 'P' }))}
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                          errors.jenis_kelamin ? 'border-red-500' : 'border-gray-300'
                        }`}
                      >
                        <option value="">Pilih jenis kelamin</option>
                        <option value="L">Laki-laki</option>
                        <option value="P">Perempuan</option>
                      </select>
                      {errors.jenis_kelamin && (
                        <p className="mt-1 text-sm text-red-600">{errors.jenis_kelamin}</p>
                      )}
                    </div>
                  </div>

                  <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                      Alamat *
                    </label>
                    <textarea
                      value={data.alamat}
                      onChange={(e) => setData((prev: AntrianFormData) => ({ ...prev, alamat: e.target.value }))}
                      rows={3}
                      className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                        errors.alamat ? 'border-red-500' : 'border-gray-300'
                      }`}
                      placeholder="Masukkan alamat lengkap"
                    />
                    {errors.alamat && (
                      <p className="mt-1 text-sm text-red-600">{errors.alamat}</p>
                    )}
                  </div>
                </div>
              )}

              {/* Step 2: Jenis Pemeriksaan */}
              {currentStep === 2 && (
                <div className="space-y-6">
                  <div className="flex items-center mb-6">
                    <Stethoscope className="h-6 w-6 text-blue-600 mr-3" />
                    <h2 className="text-xl font-semibold text-gray-900">Pilih Jenis Pemeriksaan</h2>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {jenisLab.length === 0 && (
                      <div className="text-sm text-gray-500 col-span-2">
                        Tidak ada jenis pemeriksaan aktif. Silakan hubungi admin.
                      </div>
                    )}
                    {jenisLab.map((lab) => (
                      <div
                        key={lab.id}
                        className={`
                          border-2 rounded-lg p-4 cursor-pointer transition-all hover:shadow-md
                          ${data.jenis_pemeriksaan_id === lab.id
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200 hover:border-gray-300'
                          }
                        `}
                        onClick={() => setData((prev: AntrianFormData) => ({ ...prev, jenis_pemeriksaan_id: lab.id }))}
                      >
                        <div className="flex items-start justify-between mb-3">
                          <h3 className="font-semibold text-gray-900">{lab.nama}</h3>
                          <div className={`
                            w-5 h-5 rounded-full border-2 flex items-center justify-center
                            ${data.jenis_pemeriksaan_id === lab.id
                              ? 'border-blue-500 bg-blue-500'
                              : 'border-gray-300'
                            }
                          `}>
                            {data.jenis_pemeriksaan_id === lab.id && (
                              <div className="w-2 h-2 bg-white rounded-full" />
                            )}
                          </div>
                        </div>

                        <p className="text-sm text-gray-600 mb-3">{lab.deskripsi}</p>

                        <div className="flex items-center justify-between text-sm">
                          <div className="flex items-center text-gray-500">
                            <Clock className="h-4 w-4 mr-1" />
                            <span>{lab.estimasi_waktu} menit</span>
                          </div>
                          <div className="font-semibold text-blue-600">
                            {formatCurrency(lab.harga)}
                          </div>
                        </div>

                        {lab.persyaratan && (
                          <div className="mt-2 p-2 bg-yellow-50 rounded text-xs text-yellow-800">
                            <AlertCircle className="h-3 w-3 inline mr-1" />
                            {lab.persyaratan}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {errors.jenis_pemeriksaan_id && (
                    <p className="text-sm text-red-600">{errors.jenis_pemeriksaan_id}</p>
                  )}

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Keluhan / Catatan (Opsional)
                    </label>
                    <textarea
                      value={data.keluhan || ''}
                      onChange={(e) => setData((prev: AntrianFormData) => ({ ...prev, keluhan: e.target.value }))}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Keluhan khusus yang ingin disampaikan"
                    />
                  </div>
                </div>
              )}

              {/* Step 3: Konfirmasi */}
              {currentStep === 3 && (
                <div className="space-y-6">
                  <div className="flex items-center mb-6">
                    <CheckCircle className="h-6 w-6 text-blue-600 mr-3" />
                    <h2 className="text-xl font-semibold text-gray-900">Konfirmasi Data</h2>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-6">
                    <h3 className="font-semibold text-gray-900 mb-4">Data Pasien</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600">Nama:</span>
                        <span className="ml-2 font-medium">{data.nama}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Telepon:</span>
                        <span className="ml-2 font-medium">{data.no_hp}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Tanggal Lahir:</span>
                        <span className="ml-2 font-medium">{data.tanggal_lahir}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Jenis Kelamin:</span>
                        <span className="ml-2 font-medium">
                          {data.jenis_kelamin === 'L' ? 'Laki-laki' : 'Perempuan'}
                        </span>
                      </div>
                      <div className="md:col-span-2">
                        <span className="text-gray-600">Alamat:</span>
                        <span className="ml-2 font-medium">{data.alamat}</span>
                      </div>
                    </div>
                  </div>

                  {selectedLab && (
                    <div className="bg-blue-50 rounded-lg p-6">
                      <h3 className="font-semibold text-gray-900 mb-4">Jenis Pemeriksaan</h3>
                      <div className="space-y-2 text-sm">
                        <div>
                          <span className="text-gray-600">Nama:</span>
                          <span className="ml-2 font-medium">{selectedLab.nama}</span>
                        </div>
                        <div>
                          <span className="text-gray-600">Deskripsi:</span>
                          <span className="ml-2">{selectedLab.deskripsi}</span>
                        </div>
                        <div className="flex items-center justify-between pt-2">
                          <div>
                            <span className="text-gray-600">Estimasi Waktu:</span>
                            <span className="ml-2 font-medium">{selectedLab.estimasi_waktu} menit</span>
                          </div>
                          <div className="text-lg font-bold text-blue-600">
                            {formatCurrency(selectedLab.harga)}
                          </div>
                        </div>
                        {selectedLab.persyaratan && (
                          <div className="mt-3 p-3 bg-yellow-100 rounded text-sm text-yellow-800">
                            <AlertCircle className="h-4 w-4 inline mr-2" />
                            <strong>Persyaratan:</strong> {selectedLab.persyaratan}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {data.keluhan && (
                    <div className="bg-gray-50 rounded-lg p-6">
                      <h3 className="font-semibold text-gray-900 mb-2">Catatan</h3>
                      <p className="text-sm text-gray-700">{data.keluhan}</p>
                    </div>
                  )}

                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <div className="flex items-start">
                      <AlertCircle className="h-5 w-5 text-yellow-600 mr-3 mt-0.5" />
                      <div className="text-sm text-yellow-800">
                        <p className="font-medium mb-1">Penting untuk diperhatikan:</p>
                        <ul className="list-disc list-inside space-y-1">
                          <li>Pastikan data yang Anda masukkan sudah benar</li>
                          <li>Datang 15 menit sebelum waktu yang dijadwalkan</li>
                          <li>Bawa kartu identitas dan tiket antrian</li>
                          <li>Ikuti persyaratan pemeriksaan yang telah ditentukan</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Navigation Buttons */}
              <div className="flex justify-between pt-8 border-t border-gray-200">
                <button
                  type="button"
                  onClick={prevStep}
                  disabled={currentStep === 1}
                  className="inline-flex items-center px-6 py-3 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft className="h-4 w-4 mr-2" />
                  Sebelumnya
                </button>

                {currentStep < steps.length ? (
                  <button
                    type="button"
                    onClick={nextStep}
                    className="inline-flex items-center px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Selanjutnya
                    <ChevronRight className="h-4 w-4 ml-2" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={processing}
                    className="inline-flex items-center px-8 py-3 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {processing ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2" />
                        Memproses...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Daftar Antrian
                      </>
                    )}
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
