import { renderHook, act } from '@testing-library/react';
import { useWebSocket, useAntrianUpdates } from '../resources/js/services/websocket';
import { AntrianData } from '../resources/js/services/api';

// Mock WebSocket
class MockWebSocket {
  static CONNECTING = 0;
  static OPEN = 1;
  static CLOSING = 2;
  static CLOSED = 3;

  readyState = MockWebSocket.CONNECTING;
  onopen: ((event: Event) => void) | null = null;
  onclose: ((event: CloseEvent) => void) | null = null;
  onmessage: ((event: MessageEvent) => void) | null = null;
  onerror: ((event: Event) => void) | null = null;

  constructor(public url: string) {
    // Simulate connection after a short delay
    setTimeout(() => {
      this.readyState = MockWebSocket.OPEN;
      if (this.onopen) {
        this.onopen(new Event('open'));
      }
    }, 10);
  }

  send(data: string) {
    // Mock send method
  }

  close() {
    this.readyState = MockWebSocket.CLOSED;
    if (this.onclose) {
      this.onclose(new CloseEvent('close'));
    }
  }

  // Helper method to simulate receiving messages
  simulateMessage(data: any) {
    if (this.onmessage) {
      this.onmessage(new MessageEvent('message', { data: JSON.stringify(data) }));
    }
  }

  // Helper method to simulate errors
  simulateError() {
    if (this.onerror) {
      this.onerror(new Event('error'));
    }
  }
}

// Replace global WebSocket with mock
(global as any).WebSocket = MockWebSocket;

describe('WebSocket Service', () => {
  let mockWebSocket: MockWebSocket;

  beforeEach(() => {
    // Reset environment
    process.env.VITE_WS_URL = 'ws://localhost:8080';
    
    // Clear any existing WebSocket instances
    jest.clearAllMocks();
  });

  afterEach(() => {
    if (mockWebSocket) {
      mockWebSocket.close();
    }
  });

  describe('useWebSocket Hook', () => {
    it('should initialize with disconnected state', () => {
      const { result } = renderHook(() => useWebSocket());
      
      expect(result.current.isConnected).toBe(false);
      expect(result.current.connectionStatus).toBe('disconnected');
    });

    it('should connect to WebSocket server', async () => {
      const { result } = renderHook(() => useWebSocket());
      
      // Wait for connection
      await act(async () => {
        await new Promise(resolve => setTimeout(resolve, 20));
      });
      
      expect(result.current.isConnected).toBe(true);
      expect(result.current.connectionStatus).toBe('connected');
    });

    it('should handle connection errors', async () => {
      const { result } = renderHook(() => useWebSocket());
      
      await act(async () => {
        // Simulate connection
        await new Promise(resolve => setTimeout(resolve, 20));
        
        // Get the WebSocket instance and simulate error
        const wsInstances = (MockWebSocket as any).instances;
        if (wsInstances && wsInstances.length > 0) {
          wsInstances[0].simulateError();
        }
      });
      
      expect(result.current.connectionStatus).toBe('error');
    });

    it('should reconnect after connection loss', async () => {
      const { result } = renderHook(() => useWebSocket());
      
      await act(async () => {
        // Wait for initial connection
        await new Promise(resolve => setTimeout(resolve, 20));
        
        // Simulate connection loss
        const wsInstances = (MockWebSocket as any).instances;
        if (wsInstances && wsInstances.length > 0) {
          wsInstances[0].close();
        }
        
        // Wait for reconnection attempt
        await new Promise(resolve => setTimeout(resolve, 100));
      });
      
      expect(result.current.connectionStatus).toBe('reconnecting');
    });
  });

  describe('useAntrianUpdates Hook', () => {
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

    it('should initialize with empty antrian list', () => {
      const { result } = renderHook(() => useAntrianUpdates());
      
      expect(result.current.antrianList).toEqual([]);
      expect(result.current.lastUpdate).toBeNull();
    });

    it('should update antrian list when receiving WebSocket messages', async () => {
      const { result } = renderHook(() => useAntrianUpdates());
      
      await act(async () => {
        // Wait for WebSocket connection
        await new Promise(resolve => setTimeout(resolve, 20));
        
        // Simulate receiving antrian update
        const wsInstances = (MockWebSocket as any).instances;
        if (wsInstances && wsInstances.length > 0) {
          wsInstances[0].simulateMessage({
            type: 'antrian_update',
            data: [mockAntrianData]
          });
        }
      });
      
      expect(result.current.antrianList).toHaveLength(1);
      expect(result.current.antrianList[0]).toEqual(mockAntrianData);
      expect(result.current.lastUpdate).not.toBeNull();
    });

    it('should handle antrian status updates', async () => {
      const { result } = renderHook(() => useAntrianUpdates());
      
      await act(async () => {
        // Set initial data
        result.current.setAntrianList([mockAntrianData]);
        
        // Wait for WebSocket connection
        await new Promise(resolve => setTimeout(resolve, 20));
        
        // Simulate status update
        const wsInstances = (MockWebSocket as any).instances;
        if (wsInstances && wsInstances.length > 0) {
          wsInstances[0].simulateMessage({
            type: 'antrian_status_update',
            data: {
              id: 1,
              status: 'dipanggil',
              waktu_panggil: '2024-01-15T09:00:00Z'
            }
          });
        }
      });
      
      expect(result.current.antrianList[0].status).toBe('dipanggil');
      expect(result.current.antrianList[0].waktu_panggil).toBe('2024-01-15T09:00:00Z');
    });

    it('should handle new antrian creation', async () => {
      const { result } = renderHook(() => useAntrianUpdates());
      
      const newAntrian: AntrianData = {
        ...mockAntrianData,
        id: 2,
        nomor_antrian: 'A002',
        nama: 'Jane Doe'
      };
      
      await act(async () => {
        // Set initial data
        result.current.setAntrianList([mockAntrianData]);
        
        // Wait for WebSocket connection
        await new Promise(resolve => setTimeout(resolve, 20));
        
        // Simulate new antrian
        const wsInstances = (MockWebSocket as any).instances;
        if (wsInstances && wsInstances.length > 0) {
          wsInstances[0].simulateMessage({
            type: 'antrian_created',
            data: newAntrian
          });
        }
      });
      
      expect(result.current.antrianList).toHaveLength(2);
      expect(result.current.antrianList.find(a => a.id === 2)).toEqual(newAntrian);
    });

    it('should manually set antrian list', () => {
      const { result } = renderHook(() => useAntrianUpdates());
      
      act(() => {
        result.current.setAntrianList([mockAntrianData]);
      });
      
      expect(result.current.antrianList).toHaveLength(1);
      expect(result.current.antrianList[0]).toEqual(mockAntrianData);
    });

    it('should clear antrian list', () => {
      const { result } = renderHook(() => useAntrianUpdates());
      
      act(() => {
        result.current.setAntrianList([mockAntrianData]);
        result.current.clearAntrianList();
      });
      
      expect(result.current.antrianList).toEqual([]);
    });
  });

  describe('WebSocket Message Handling', () => {
    it('should ignore invalid message formats', async () => {
      const { result } = renderHook(() => useAntrianUpdates());
      
      await act(async () => {
        // Wait for WebSocket connection
        await new Promise(resolve => setTimeout(resolve, 20));
        
        // Simulate invalid message
        const wsInstances = (MockWebSocket as any).instances;
        if (wsInstances && wsInstances.length > 0) {
          wsInstances[0].simulateMessage('invalid json');
        }
      });
      
      // Should not crash and list should remain empty
      expect(result.current.antrianList).toEqual([]);
    });

    it('should handle unknown message types gracefully', async () => {
      const { result } = renderHook(() => useAntrianUpdates());
      
      await act(async () => {
        // Wait for WebSocket connection
        await new Promise(resolve => setTimeout(resolve, 20));
        
        // Simulate unknown message type
        const wsInstances = (MockWebSocket as any).instances;
        if (wsInstances && wsInstances.length > 0) {
          wsInstances[0].simulateMessage({
            type: 'unknown_type',
            data: { some: 'data' }
          });
        }
      });
      
      // Should not crash and list should remain empty
      expect(result.current.antrianList).toEqual([]);
    });
  });
});