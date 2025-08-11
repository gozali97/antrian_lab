import { apiService, ApiResponse, AntrianData, JenisPemeriksaanData } from '../resources/js/services/api';

// Mock fetch globally
const mockFetch = jest.fn();
global.fetch = mockFetch;

describe('API Service', () => {
  beforeEach(() => {
    mockFetch.mockClear();
    // Reset any stored tokens
    localStorage.clear();
  });

  describe('Authentication', () => {
    it('should set authorization header when token is available', async () => {
      localStorage.setItem('auth_token', 'test-token');
      
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true, data: [] })
      });

      await apiService.antrian.getAll();

      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/antrian'),
        expect.objectContaining({
          headers: expect.objectContaining({
            'Authorization': 'Bearer test-token'
          })
        })
      );
    });

    it('should not set authorization header when token is not available', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true, data: [] })
      });

      await apiService.antrian.getAll();

      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/antrian'),
        expect.objectContaining({
          headers: expect.not.objectContaining({
            'Authorization': expect.anything()
          })
        })
      );
    });
  });

  describe('Antrian API', () => {
    const mockAntrianData: AntrianData = {
      id: 1,
      nomor_antrian: 'A001',
      nama: 'John Doe',
      no_hp: '081234567890',
      alamat: 'Jakarta',
      tanggal_lahir: '1990-01-01',
      jenis_pemeriksaan_id: 1,
      status: 'menunggu',
      waktu_daftar: '2024-01-15T08:00:00Z',
      waktu_panggil: null,
      jenis_pemeriksaan: {
        id: 1,
        nama: 'Darah Lengkap',
        deskripsi: 'Pemeriksaan darah lengkap',
        harga: 50000,
        estimasi_waktu: 30
      }
    };

    it('should get all antrian', async () => {
      const mockResponse: ApiResponse<{ data: AntrianData[] }> = {
        success: true,
        data: { data: [mockAntrianData] },
        message: 'Success'
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse
      });

      const result = await apiService.antrian.getAll();

      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/antrian'),
        expect.objectContaining({
          method: 'GET'
        })
      );
      expect(result.data).toEqual(mockResponse);
    });

    it('should create new antrian', async () => {
      const newAntrianData = {
        nama: 'Jane Doe',
        no_hp: '081234567891',
        alamat: 'Bandung',
        tanggal_lahir: '1995-05-15',
        jenis_pemeriksaan_id: 1
      };

      const mockResponse: ApiResponse<AntrianData> = {
        success: true,
        data: { ...mockAntrianData, ...newAntrianData, id: 2 },
        message: 'Antrian created successfully'
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse
      });

      const result = await apiService.antrian.create(newAntrianData);

      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/antrian'),
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            'Content-Type': 'application/json'
          }),
          body: JSON.stringify(newAntrianData)
        })
      );
      expect(result.data).toEqual(mockResponse);
    });

    it('should call antrian', async () => {
      const callData = {
        petugas_id: 1,
        counter: '1'
      };

      const mockResponse: ApiResponse<AntrianData> = {
        success: true,
        data: { ...mockAntrianData, status: 'dipanggil' },
        message: 'Antrian called successfully'
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse
      });

      const result = await apiService.antrian.panggil(1, callData);

      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/antrian/1/panggil'),
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            'Content-Type': 'application/json'
          }),
          body: JSON.stringify(callData)
        })
      );
      expect(result.data).toEqual(mockResponse);
    });
  });

  describe('Jenis Pemeriksaan API', () => {
    const mockJenisPemeriksaanData: JenisPemeriksaanData = {
      id: 1,
      nama: 'Darah Lengkap',
      deskripsi: 'Pemeriksaan darah lengkap',
      harga: 50000,
      estimasi_waktu: 30
    };

    it('should get all jenis pemeriksaan', async () => {
      const mockResponse: ApiResponse<JenisPemeriksaanData[]> = {
        success: true,
        data: [mockJenisPemeriksaanData],
        message: 'Success'
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse
      });

      const result = await apiService.jenisPemeriksaan.getAll();

      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/jenis-pemeriksaan'),
        expect.objectContaining({
          method: 'GET'
        })
      );
      expect(result.data).toEqual(mockResponse);
    });
  });

  describe('Error Handling', () => {
    it('should handle network errors', async () => {
      mockFetch.mockRejectedValueOnce(new Error('Network error'));

      await expect(apiService.antrian.getAll()).rejects.toThrow('Network error');
    });

    it('should handle HTTP errors', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 404,
        statusText: 'Not Found',
        json: async () => ({ message: 'Resource not found' })
      });

      await expect(apiService.antrian.getAll()).rejects.toThrow();
    });

    it('should handle invalid JSON responses', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => { throw new Error('Invalid JSON'); }
      });

      await expect(apiService.antrian.getAll()).rejects.toThrow('Invalid JSON');
    });
  });

  describe('Utility Functions', () => {
    it('should handle loading states', () => {
      const { isLoading, setLoading } = apiService.utils.useLoadingState();
      
      expect(isLoading).toBe(false);
      
      setLoading(true);
      // Note: In a real test, you'd need to test this with a React component
      // This is just to verify the function exists and can be called
    });

    it('should handle errors', () => {
      const error = new Error('Test error');
      const { message, type } = apiService.utils.handleError(error);
      
      expect(message).toBe('Test error');
      expect(type).toBe('error');
    });
  });
});