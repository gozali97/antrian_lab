import { Clock, User, Calendar, MapPin } from 'lucide-react';
import StatusBadge from './StatusBadge';

interface QueueCardProps {
  nomorAntrian: string;
  namaPasien: string;
  jenisLab: string;
  waktuDaftar: string;
  estimasiWaktu?: string;
  status: 'menunggu' | 'dipanggil' | 'sedang_dilayani' | 'selesai' | 'dibatalkan';
  loket?: string;
  onClick?: () => void;
  className?: string;
}

export default function QueueCard({
  nomorAntrian,
  namaPasien,
  jenisLab,
  waktuDaftar,
  estimasiWaktu,
  status,
  loket,
  onClick,
  className = ''
}: QueueCardProps) {
  const formatTime = (timeString: string) => {
    return new Date(timeString).toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDate = (timeString: string) => {
    return new Date(timeString).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  return (
    <div 
      className={`
        bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow cursor-pointer
        ${status === 'dipanggil' ? 'ring-2 ring-blue-500 bg-blue-50' : ''}
        ${status === 'sedang_dilayani' ? 'ring-2 ring-green-500 bg-green-50' : ''}
        ${className}
      `}
      onClick={onClick}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-3">
          <div className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-bold">
            #{nomorAntrian}
          </div>
          <StatusBadge status={status} />
        </div>
        {loket && (
          <div className="flex items-center space-x-1 text-sm text-gray-600">
            <MapPin className="h-4 w-4" />
            <span>Loket {loket}</span>
          </div>
        )}
      </div>

      {/* Patient Info */}
      <div className="space-y-2">
        <div className="flex items-center space-x-2">
          <User className="h-4 w-4 text-gray-500" />
          <span className="font-medium text-gray-900">{namaPasien}</span>
        </div>
        
        <div className="text-sm text-gray-600">
          <span className="font-medium">Jenis Lab:</span> {jenisLab}
        </div>
      </div>

      {/* Time Info */}
      <div className="mt-3 pt-3 border-t border-gray-100">
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center space-x-2 text-gray-600">
            <Calendar className="h-4 w-4" />
            <span>{formatDate(waktuDaftar)}</span>
          </div>
          <div className="flex items-center space-x-2 text-gray-600">
            <Clock className="h-4 w-4" />
            <span>{formatTime(waktuDaftar)}</span>
          </div>
        </div>
        
        {estimasiWaktu && status === 'menunggu' && (
          <div className="mt-2 text-sm text-blue-600">
            <span className="font-medium">Estimasi:</span> {estimasiWaktu}
          </div>
        )}
      </div>

      {/* Action indicator for interactive cards */}
      {onClick && (
        <div className="mt-3 text-xs text-gray-400 text-center">
          Klik untuk detail
        </div>
      )}
    </div>
  );
}

export { QueueCard };