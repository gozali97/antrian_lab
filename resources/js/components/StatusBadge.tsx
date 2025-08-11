import { Clock, Phone, Play, CheckCircle, XCircle } from 'lucide-react';

interface StatusBadgeProps {
  status: 'menunggu' | 'dipanggil' | 'sedang_dilayani' | 'selesai' | 'dibatalkan';
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
}

const statusConfig = {
  menunggu: {
    label: 'Menunggu',
    color: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    icon: Clock
  },
  dipanggil: {
    label: 'Dipanggil',
    color: 'bg-blue-100 text-blue-800 border-blue-200',
    icon: Phone
  },
  sedang_dilayani: {
    label: 'Sedang Dilayani',
    color: 'bg-green-100 text-green-800 border-green-200',
    icon: Play
  },
  selesai: {
    label: 'Selesai',
    color: 'bg-gray-100 text-gray-800 border-gray-200',
    icon: CheckCircle
  },
  dibatalkan: {
    label: 'Dibatalkan',
    color: 'bg-red-100 text-red-800 border-red-200',
    icon: XCircle
  }
};

const sizeConfig = {
  sm: {
    padding: 'px-2 py-1',
    text: 'text-xs',
    iconSize: 'h-3 w-3'
  },
  md: {
    padding: 'px-3 py-1',
    text: 'text-sm',
    iconSize: 'h-4 w-4'
  },
  lg: {
    padding: 'px-4 py-2',
    text: 'text-base',
    iconSize: 'h-5 w-5'
  }
};

export default function StatusBadge({
  status,
  size = 'md',
  showIcon = true
}: StatusBadgeProps) {
  // Normalisasi status dari backend ke label FE
  const normalizedStatus = ((): keyof typeof statusConfig => {
    // status bertipe union FE; tambahkan pengecekan string bebas untuk kasus BE
    if (status === 'sedang_dilayani' || (status as unknown as string) === 'sedang_diperiksa') return 'sedang_dilayani';
    if (status === 'dibatalkan' || (status as any) === 'batal') return 'dibatalkan';
    if (status === 'dipanggil') return 'dipanggil';
    if (status === 'selesai') return 'selesai';
    return 'menunggu';
  })();

  const fallback = { label: 'Status', color: 'bg-gray-100 text-gray-700 border-gray-200', icon: Clock };
  const config = (statusConfig as any)[normalizedStatus] || fallback;
  const sizeStyles = (sizeConfig as any)[size] || sizeConfig.md;
  const Icon = config.icon || Clock;

  return (
    <span className={`
      inline-flex items-center font-medium rounded-full border
      ${config.color}
      ${sizeStyles.padding}
      ${sizeStyles.text}
    `}>
      {showIcon && (
        <Icon className={`${sizeStyles.iconSize} mr-1`} />
      )}
      {config.label}
    </span>
  );
}

// Export status options for use in other components
export const statusOptions = [
  { value: 'menunggu', label: 'Menunggu' },
  { value: 'dipanggil', label: 'Dipanggil' },
  { value: 'sedang_dilayani', label: 'Sedang Dilayani' },
  { value: 'selesai', label: 'Selesai' },
  { value: 'dibatalkan', label: 'Dibatalkan' }
] as const;

// Helper function to get status color for charts/graphs
export function getStatusColor(status: string): string {
  switch (status) {
    case 'menunggu':
      return '#fbbf24'; // yellow-400
    case 'dipanggil':
      return '#3b82f6'; // blue-500
    case 'sedang_dilayani':
      return '#10b981'; // green-500
    case 'selesai':
      return '#6b7280'; // gray-500
    case 'dibatalkan':
      return '#ef4444'; // red-500
    default:
      return '#6b7280'; // gray-500
  }
}
