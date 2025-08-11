import { useState, useEffect, useRef } from 'react';
import { router } from '@inertiajs/react';
import { 
  Printer, 
  Download, 
  ArrowLeft, 
  CheckCircle, 
  Clock,
  MapPin,
  Phone,
  Calendar,
  User,
  FileText,
  QrCode
} from 'lucide-react';
import PublicLayout from '@/layouts/PublicLayout';
import { PrintButton } from '@/components/PrintButton';

interface AntrianData {
  id: number;
  nomorAntrian: string;
  namaPasien: string;
  jenisLab: string;
  waktuDaftar: string;
  estimasiWaktu?: string;
  status: 'menunggu' | 'dipanggil' | 'sedang_dilayani' | 'selesai' | 'dibatalkan';
  loket?: string;
  qrCode?: string;
  posisiAntrian?: number;
}

interface CetakTiketProps {
  antrian?: AntrianData;
  success?: boolean;
  message?: string;
}

export default function CetakTiket({ antrian, success, message }: CetakTiketProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [autoPrintEnabled, setAutoPrintEnabled] = useState(true);
  const [printCount, setPrintCount] = useState(0);
  const ticketRef = useRef<HTMLDivElement>(null);

  // Mock data untuk demo
  const mockAntrian: AntrianData = {
    id: 1,
    nomorAntrian: 'A001',
    namaPasien: 'Ahmad Wijaya',
    jenisLab: 'Hematologi Lengkap',
    waktuDaftar: '2024-01-15T08:30:00',
    estimasiWaktu: '10 menit',
    status: 'menunggu',
    qrCode: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=A001',
    posisiAntrian: 5
  };

  const antrianData = antrian || mockAntrian;

  // Auto print on page load
  useEffect(() => {
    if (autoPrintEnabled && success && antrianData && printCount === 0) {
      const timer = setTimeout(() => {
        handlePrint();
      }, 1000); // Delay 1 second for better UX

      return () => clearTimeout(timer);
    }
  }, [autoPrintEnabled, success, antrianData, printCount]);

  const handlePrint = () => {
    if (ticketRef.current) {
      const printContent = ticketRef.current.innerHTML;
      const printWindow = window.open('', '_blank');
      
      if (printWindow) {
        printWindow.document.write(`
          <!DOCTYPE html>
          <html>
            <head>
              <title>Tiket Antrian - ${antrianData.nomorAntrian}</title>
              <style>
                body {
                  font-family: 'Courier New', monospace;
                  margin: 0;
                  padding: 20px;
                  background: white;
                }
                .ticket {
                  width: 300px;
                  margin: 0 auto;
                  border: 2px dashed #333;
                  padding: 20px;
                  text-align: center;
                }
                .header {
                  border-bottom: 1px solid #333;
                  padding-bottom: 10px;
                  margin-bottom: 15px;
                }
                .queue-number {
                  font-size: 48px;
                  font-weight: bold;
                  margin: 20px 0;
                }
                .info-row {
                  display: flex;
                  justify-content: space-between;
                  margin: 8px 0;
                  font-size: 12px;
                }
                .footer {
                  border-top: 1px solid #333;
                  padding-top: 10px;
                  margin-top: 15px;
                  font-size: 10px;
                }
                @media print {
                  body { margin: 0; padding: 0; }
                  .ticket { border: none; }
                }
              </style>
            </head>
            <body>
              ${printContent}
            </body>
          </html>
        `);
        
        printWindow.document.close();
        printWindow.focus();
        printWindow.print();
        printWindow.close();
        
        setPrintCount(prev => prev + 1);
      }
    }
  };

  const handleDownload = () => {
    if (ticketRef.current) {
      // Create a canvas to convert HTML to image
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      if (ctx) {
        canvas.width = 400;
        canvas.height = 600;
        
        // Simple text-based ticket for download
        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        ctx.fillStyle = 'black';
        ctx.font = 'bold 24px Arial';
        ctx.textAlign = 'center';
        
        let y = 50;
        ctx.fillText('LABORATORIUM KLINIK', canvas.width / 2, y);
        
        y += 40;
        ctx.font = 'bold 48px Arial';
        ctx.fillText(antrianData.nomorAntrian, canvas.width / 2, y);
        
        y += 60;
        ctx.font = '16px Arial';
        ctx.fillText(antrianData.namaPasien, canvas.width / 2, y);
        
        y += 30;
        ctx.fillText(antrianData.jenisLab, canvas.width / 2, y);
        
        y += 40;
        ctx.fillText(`Waktu Daftar: ${formatDateTime(antrianData.waktuDaftar)}`, canvas.width / 2, y);
        
        if (antrianData.posisiAntrian) {
          y += 30;
          ctx.fillText(`Posisi Antrian: ${antrianData.posisiAntrian}`, canvas.width / 2, y);
        }
        
        // Convert to blob and download
        canvas.toBlob((blob) => {
          if (blob) {
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `tiket-${antrianData.nomorAntrian}.png`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
          }
        });
      }
    }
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

  const getEstimatedCallTime = () => {
    if (!antrianData.posisiAntrian || !antrianData.estimasiWaktu) return null;
    
    const avgTimePerQueue = 10; // minutes
    const estimatedMinutes = antrianData.posisiAntrian * avgTimePerQueue;
    const callTime = new Date(Date.now() + estimatedMinutes * 60000);
    
    return callTime.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (!success && !antrianData) {
    return (
      <PublicLayout title="Cetak Tiket" description="Cetak tiket antrian laboratorium">
        <div className="min-h-screen flex items-center justify-center py-12">
          <div className="max-w-md w-full">
            <div className="text-center">
              <div className="text-red-500 mb-4">
                <FileText className="h-16 w-16 mx-auto" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Tiket Tidak Ditemukan
              </h2>
              <p className="text-gray-600 mb-6">
                {message || 'Terjadi kesalahan saat memuat data tiket.'}
              </p>
              <button
                onClick={() => router.visit('/daftar-antrian')}
                className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Kembali ke Pendaftaran
              </button>
            </div>
          </div>
        </div>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout title="Cetak Tiket" description="Cetak tiket antrian laboratorium">
      <div className="min-h-screen py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Success Message */}
          {success && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-8">
              <div className="flex items-center">
                <CheckCircle className="h-5 w-5 text-green-600 mr-2" />
                <p className="text-green-800">
                  {message || 'Pendaftaran antrian berhasil! Tiket Anda telah disiapkan.'}
                </p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Ticket Preview */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">
                  Preview Tiket
                </h2>
                <div className="flex items-center space-x-2">
                  <label className="inline-flex items-center text-sm">
                    <input
                      type="checkbox"
                      checked={autoPrintEnabled}
                      onChange={(e) => setAutoPrintEnabled(e.target.checked)}
                      className="rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
                    />
                    <span className="ml-2 text-gray-600">Auto Print</span>
                  </label>
                </div>
              </div>

              {/* Printable Ticket */}
              <div ref={ticketRef} className="ticket-container">
                <div className="bg-white border-2 border-dashed border-gray-400 p-6 max-w-sm mx-auto font-mono text-center">
                  {/* Header */}
                  <div className="border-b border-gray-400 pb-3 mb-4">
                    <h3 className="font-bold text-lg">LABORATORIUM KLINIK</h3>
                    <p className="text-sm text-gray-600">Jl. Kesehatan No. 123</p>
                    <p className="text-sm text-gray-600">Telp: (021) 123-4567</p>
                  </div>

                  {/* Queue Number */}
                  <div className="my-6">
                    <div className="text-4xl font-bold text-blue-600 mb-2">
                      #{antrianData.nomorAntrian}
                    </div>
                    <div className="text-sm text-gray-600">NOMOR ANTRIAN</div>
                  </div>

                  {/* Patient Info */}
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Nama:</span>
                      <span className="font-medium">{antrianData.namaPasien}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Jenis Lab:</span>
                      <span className="font-medium">{antrianData.jenisLab}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Waktu Daftar:</span>
                      <span className="font-medium">{formatTime(antrianData.waktuDaftar)}</span>
                    </div>
                    {antrianData.posisiAntrian && (
                      <div className="flex justify-between">
                        <span>Posisi Antrian:</span>
                        <span className="font-medium">{antrianData.posisiAntrian}</span>
                      </div>
                    )}
                    {getEstimatedCallTime() && (
                      <div className="flex justify-between">
                        <span>Estimasi Panggil:</span>
                        <span className="font-medium">{getEstimatedCallTime()}</span>
                      </div>
                    )}
                  </div>

                  {/* QR Code */}
                  {antrianData.qrCode && (
                    <div className="my-4">
                      <img 
                        src={antrianData.qrCode} 
                        alt="QR Code" 
                        className="w-20 h-20 mx-auto"
                      />
                      <div className="text-xs text-gray-500 mt-1">Scan untuk info antrian</div>
                    </div>
                  )}

                  {/* Footer */}
                  <div className="border-t border-gray-400 pt-3 mt-4 text-xs text-gray-600">
                    <p>Harap datang 15 menit sebelum estimasi waktu</p>
                    <p>Simpan tiket ini sampai selesai pemeriksaan</p>
                    <p className="mt-2">
                      Dicetak: {formatDateTime(new Date().toISOString())}
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 mt-6">
                <button
                  onClick={handlePrint}
                  disabled={isLoading}
                  className="flex-1 inline-flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <Printer className="h-4 w-4 mr-2" />
                  {isLoading ? 'Mencetak...' : 'Cetak Tiket'}
                </button>
                
                <button
                  onClick={handleDownload}
                  className="flex-1 inline-flex items-center justify-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Download
                </button>
              </div>

              {printCount > 0 && (
                <div className="mt-4 text-center text-sm text-gray-600">
                  Tiket telah dicetak {printCount} kali
                </div>
              )}
            </div>

            {/* Information Panel */}
            <div className="space-y-6">
              {/* Queue Status */}
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Status Antrian
                </h3>
                <div className="space-y-4">
                  <div className="flex items-center">
                    <Clock className="h-5 w-5 text-blue-600 mr-3" />
                    <div>
                      <p className="font-medium">Waktu Pendaftaran</p>
                      <p className="text-sm text-gray-600">{formatDateTime(antrianData.waktuDaftar)}</p>
                    </div>
                  </div>
                  
                  {antrianData.posisiAntrian && (
                    <div className="flex items-center">
                      <User className="h-5 w-5 text-yellow-600 mr-3" />
                      <div>
                        <p className="font-medium">Posisi dalam Antrian</p>
                        <p className="text-sm text-gray-600">Nomor {antrianData.posisiAntrian} dari antrian</p>
                      </div>
                    </div>
                  )}
                  
                  {getEstimatedCallTime() && (
                    <div className="flex items-center">
                      <Calendar className="h-5 w-5 text-green-600 mr-3" />
                      <div>
                        <p className="font-medium">Estimasi Waktu Panggil</p>
                        <p className="text-sm text-gray-600">Sekitar pukul {getEstimatedCallTime()}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Instructions */}
              <div className="bg-blue-50 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-blue-900 mb-4">
                  Petunjuk Penting
                </h3>
                <ul className="space-y-2 text-sm text-blue-800">
                  <li className="flex items-start">
                    <span className="inline-block w-2 h-2 bg-blue-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                    Harap datang 15 menit sebelum estimasi waktu panggil
                  </li>
                  <li className="flex items-start">
                    <span className="inline-block w-2 h-2 bg-blue-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                    Bawa tiket ini dan kartu identitas saat dipanggil
                  </li>
                  <li className="flex items-start">
                    <span className="inline-block w-2 h-2 bg-blue-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                    Pantau status antrian di dashboard atau scan QR code
                  </li>
                  <li className="flex items-start">
                    <span className="inline-block w-2 h-2 bg-blue-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                    Jika terlambat lebih dari 30 menit, antrian akan dibatalkan
                  </li>
                </ul>
              </div>

              {/* Contact Info */}
              <div className="bg-gray-50 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Informasi Kontak
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center">
                    <MapPin className="h-4 w-4 text-gray-600 mr-3" />
                    <span className="text-sm text-gray-700">
                      Jl. Kesehatan No. 123, Jakarta Pusat
                    </span>
                  </div>
                  <div className="flex items-center">
                    <Phone className="h-4 w-4 text-gray-600 mr-3" />
                    <span className="text-sm text-gray-700">
                      (021) 123-4567
                    </span>
                  </div>
                  <div className="flex items-center">
                    <Clock className="h-4 w-4 text-gray-600 mr-3" />
                    <span className="text-sm text-gray-700">
                      Senin - Sabtu: 07:00 - 17:00
                    </span>
                  </div>
                </div>
              </div>

              {/* Navigation */}
              <div className="flex flex-col sm:flex-row gap-4">
                <button
                  onClick={() => router.visit('/dashboard-antrian')}
                  className="flex-1 inline-flex items-center justify-center px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                >
                  <QrCode className="h-4 w-4 mr-2" />
                  Cek Status Antrian
                </button>
                
                <button
                  onClick={() => router.visit('/')}
                  className="flex-1 inline-flex items-center justify-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Kembali ke Beranda
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}