import axios, { AxiosInstance, AxiosResponse, AxiosError } from 'axios';
import { router } from '@inertiajs/react';

// Types for API responses
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: Record<string, string[]>;
}

export interface AntrianData {
  id: number;
  nomor_antrian: string;
  nik: string;
  nama: string;
  alamat: string;
  no_hp: string;
  tanggal_lahir: string;
  jenis_pemeriksaan_id: number;
  status: 'menunggu' | 'dipanggil' | 'sedang_diperiksa' | 'selesai' | 'batal';
  waktu_daftar: string;
  waktu_panggil?: string;
  waktu_selesai?: string;
  jenis_pemeriksaan?: {
    id: number;
    kode: string;
    nama: string;
    estimasi_waktu: number;
    harga: number;
  };
}

export interface CreateAntrianRequest {
  nik: string;
  nama: string;
  alamat: string;
  no_hp: string;
  jenis_pemeriksaan_id: number;
  tanggal_lahir: string;
}

export interface AntrianStatusResponse {
  antrian_aktif: AntrianData[];
  total_menunggu: number;
  rata_rata_waktu: number;
}

export interface PemanggilanRequest {
  petugas_id: number;
  counter: string;
}

export interface PemanggilanResponse {
  status: boolean;
  voice_url?: string;
  message: string;
}

// Create axios instance
const api: AxiosInstance = axios.create({
  baseURL: '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Add CSRF token if available
    const token = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
    if (token) {
      config.headers['X-CSRF-TOKEN'] = token;
    }

    // Add auth token if available
    const authToken = localStorage.getItem('auth_token');
    if (authToken) {
      config.headers.Authorization = `Bearer ${authToken}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  (error: AxiosError) => {
    // Handle common errors
    if (error.response?.status === 401) {
      // Unauthorized - redirect to login
      localStorage.removeItem('auth_token');
      router.visit('/login');
    } else if (error.response?.status === 403) {
      // Forbidden - show error message
      console.error('Access forbidden:', error.response.data);
    } else if (error.response?.status === 422) {
      // Validation errors - handled by components
      console.warn('Validation errors:', error.response.data);
    } else if (error.response?.status >= 500) {
      // Server errors
      console.error('Server error:', error.response.data);
    } else if (error.code === 'ECONNABORTED') {
      // Timeout
      console.error('Request timeout');
    }

    return Promise.reject(error);
  }
);

// API service methods
export const apiService = {
  // Antrian endpoints
  antrian: {
    // Get all antrian with filters
    getAll: (params?: {
      status?: string;
      tanggal?: string;
      jenis_pemeriksaan_id?: number;
      search?: string;
      page?: number;
      per_page?: number;
    }): Promise<AxiosResponse<ApiResponse<{ data: AntrianData[]; meta: any }>>> => {
      return api.get('/antrian', { params });
    },

    // Get antrian by ID
    getById: (id: number): Promise<AxiosResponse<ApiResponse<AntrianData>>> => {
      return api.get(`/antrian/${id}`);
    },

    // Create new antrian
    create: (data: CreateAntrianRequest): Promise<AxiosResponse<ApiResponse<AntrianData>>> => {
      return api.post('/antrian', data);
    },

    // Update antrian
    update: (id: number, data: Partial<AntrianData>): Promise<AxiosResponse<ApiResponse<AntrianData>>> => {
      return api.put(`/antrian/${id}`, data);
    },

    // Delete antrian
    delete: (id: number): Promise<AxiosResponse<ApiResponse<null>>> => {
      return api.delete(`/antrian/${id}`);
    },

    // Get real-time status
    getStatus: (): Promise<AxiosResponse<ApiResponse<AntrianStatusResponse>>> => {
      return api.get('/antrian/status');
    },

    // Call antrian
    panggil: (id: number, data: PemanggilanRequest): Promise<AxiosResponse<ApiResponse<PemanggilanResponse>>> => {
      return api.post(`/antrian/${id}/panggil`, data);
    },

    // Get antrian by nomor or NIK
    search: (query: string): Promise<AxiosResponse<ApiResponse<AntrianData[]>>> => {
      return api.get('/antrian/search', { params: { q: query } });
    },
  },

  // Jenis Pemeriksaan endpoints
  jenisPemeriksaan: {
    getAll: (): Promise<AxiosResponse<ApiResponse<any[]>>> => {
      return api.get('/jenis-pemeriksaan');
    },

    getById: (id: number): Promise<AxiosResponse<ApiResponse<any>>> => {
      return api.get(`/jenis-pemeriksaan/${id}`);
    },

    create: (data: any): Promise<AxiosResponse<ApiResponse<any>>> => {
      return api.post('/jenis-pemeriksaan', data);
    },

    update: (id: number, data: any): Promise<AxiosResponse<ApiResponse<any>>> => {
      return api.put(`/jenis-pemeriksaan/${id}`, data);
    },

    delete: (id: number): Promise<AxiosResponse<ApiResponse<null>>> => {
      return api.delete(`/jenis-pemeriksaan/${id}`);
    },
  },

  // User management endpoints
  users: {
    getAll: (params?: {
      role?: string;
      search?: string;
      page?: number;
      per_page?: number;
    }): Promise<AxiosResponse<ApiResponse<{ data: any[]; meta: any }>>> => {
      return api.get('/users', { params });
    },

    getById: (id: number): Promise<AxiosResponse<ApiResponse<any>>> => {
      return api.get(`/users/${id}`);
    },

    create: (data: any): Promise<AxiosResponse<ApiResponse<any>>> => {
      return api.post('/users', data);
    },

    update: (id: number, data: any): Promise<AxiosResponse<ApiResponse<any>>> => {
      return api.put(`/users/${id}`, data);
    },

    delete: (id: number): Promise<AxiosResponse<ApiResponse<null>>> => {
      return api.delete(`/users/${id}`);
    },
  },

  // Reports endpoints
  reports: {
    getAntrianReport: (params: {
      start_date: string;
      end_date: string;
      jenis_pemeriksaan_id?: number;
      status?: string;
    }): Promise<AxiosResponse<ApiResponse<any>>> => {
      return api.get('/reports/antrian', { params });
    },

    exportAntrianReport: (params: {
      start_date: string;
      end_date: string;
      format: 'excel' | 'pdf';
      jenis_pemeriksaan_id?: number;
      status?: string;
    }): Promise<AxiosResponse<Blob>> => {
      return api.get('/reports/antrian/export', {
        params,
        responseType: 'blob',
      });
    },

    getDashboardStats: (): Promise<AxiosResponse<ApiResponse<any>>> => {
      return api.get('/reports/dashboard');
    },
  },

  // Voice endpoints
  voice: {
    generateAnnouncement: (data: {
      nomor_antrian: string;
      counter: string;
      nama?: string;
    }): Promise<AxiosResponse<ApiResponse<{ audio_url: string }>>> => {
      return api.post('/voice/generate', data);
    },

    playAnnouncement: (audioUrl: string): Promise<void> => {
      return new Promise((resolve, reject) => {
        const audio = new Audio(audioUrl);
        audio.onended = () => resolve();
        audio.onerror = () => reject(new Error('Failed to play audio'));
        audio.play().catch(reject);
      });
    },
  },

  // Print endpoints
  print: {
    generateTicket: (antrianId: number): Promise<AxiosResponse<ApiResponse<{ pdf_url: string }>>> => {
      return api.get(`/print/ticket/${antrianId}`);
    },

    printThermal: (antrianId: number, printerName?: string): Promise<AxiosResponse<ApiResponse<any>>> => {
      return api.post(`/print/thermal/${antrianId}`, { printer_name: printerName });
    },
  },
};

// Error handling utility
export const handleApiError = (error: AxiosError): string => {
  if (error.response?.data) {
    const data = error.response.data as any;
    if (data.message) {
      return data.message;
    }
    if (data.errors) {
      const firstError = Object.values(data.errors)[0] as string[];
      return firstError[0] || 'Validation error';
    }
  }
  
  if (error.code === 'ECONNABORTED') {
    return 'Request timeout. Please try again.';
  }
  
  if (error.response?.status === 500) {
    return 'Server error. Please try again later.';
  }
  
  return error.message || 'An unexpected error occurred';
};

// Loading state utility
export const createLoadingState = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const execute = async <T>(apiCall: () => Promise<T>): Promise<T | null> => {
    try {
      setLoading(true);
      setError(null);
      const result = await apiCall();
      return result;
    } catch (err) {
      const errorMessage = handleApiError(err as AxiosError);
      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { loading, error, execute, setError };
};

export default api;