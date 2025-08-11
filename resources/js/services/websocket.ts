import { useEffect, useRef, useState, useCallback } from 'react';
import Pusher from 'pusher-js';
import Echo from 'laravel-echo';

// Extend window interface for Pusher
declare global {
  interface Window {
    Pusher: typeof Pusher;
    Echo: Echo<any>;
  }
}

// Define interfaces locally
interface AntrianData {
  id: number;
  nomor_antrian: string;
  nama: string;
  no_hp: string;
  alamat: string;
  tanggal_lahir: string;
  jenis_pemeriksaan_id: number;
  status: 'menunggu' | 'dipanggil' | 'sedang_dilayani' | 'selesai' | 'dibatalkan';
  waktu_daftar: string;
  waktu_panggil?: string;
  jenis_pemeriksaan?: {
    nama: string;
    estimasi_waktu?: number;
  };
}

interface AntrianStatusResponse {
  total_antrian: number;
  antrian_menunggu: number;
  antrian_dipanggil: number;
  antrian_selesai: number;
  antrian_batal: number;
  waktu_tunggu_rata_rata: number;
  data: AntrianData[];
  // Compatibility with DashboardStats
  totalAntrian: number;
  antrianMenunggu: number;
  antrianDilayani: number;
  rataRataWaktu: string;
}

// Pusher event types
export interface PusherEvent {
  type: 'antrian_created' | 'antrian_updated' | 'antrian_called' | 'antrian_completed' | 'status_update';
  data: any;
  timestamp: string;
}

export interface AntrianCreatedEvent extends PusherEvent {
  type: 'antrian_created';
  data: AntrianData;
}

export interface AntrianUpdatedEvent extends PusherEvent {
  type: 'antrian_updated';
  data: AntrianData;
}

export interface AntrianCalledEvent extends PusherEvent {
  type: 'antrian_called';
  data: {
    antrian: AntrianData;
    counter: string;
    petugas: string;
    voice_url?: string;
  };
}

export interface AntrianCompletedEvent extends PusherEvent {
  type: 'antrian_completed';
  data: AntrianData;
}

export interface StatusUpdateEvent extends PusherEvent {
  type: 'status_update';
  data: AntrianStatusResponse;
}

// Connection states
export type ConnectionState = 'connecting' | 'connected' | 'disconnected' | 'error';

// Pusher service class
class PusherService {
  private echo: Echo<any> | null = null;
  private pusher: Pusher | null = null;
  private listeners: Map<string, Set<(event: PusherEvent) => void>> = new Map();
  private connectionStateListeners: Set<(state: ConnectionState) => void> = new Set();
  private currentState: ConnectionState = 'disconnected';
  private channels: Map<string, any> = new Map();

  constructor() {
    this.setupEventListeners();
  }

  private setupEventListeners() {
    if (typeof window !== 'undefined') {
      window.addEventListener('beforeunload', () => {
        this.disconnect();
      });

      window.addEventListener('online', () => {
        if (this.currentState === 'disconnected') {
          this.connect();
        }
      });

      window.addEventListener('offline', () => {
        this.disconnect();
      });
    }
  }

  connect(): void {
    if (this.echo && this.currentState === 'connected') {
      return;
    }

    this.setState('connecting');

    try {
      // Configure Pusher
      window.Pusher = Pusher;

      this.echo = new Echo({
        broadcaster: 'pusher',
        key: 'd7e7e956310b9a4d659d',
        cluster: 'ap1',
        forceTLS: true,
        enabledTransports: ['ws', 'wss'],
        authEndpoint: '/api/broadcasting/auth',
        auth: {
          headers: {
            'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
          },
        },
      });

      this.pusher = this.echo.connector.pusher;

      // Setup Pusher event handlers
      this.setupPusherHandlers();

    } catch (error) {
      console.error('Pusher connection error:', error);
      this.setState('error');
    }
  }

  private setupPusherHandlers(): void {
    if (!this.pusher) return;

    this.pusher.connection.bind('connected', () => {
      console.log('Pusher connected');
      this.setState('connected');
    });

    this.pusher.connection.bind('disconnected', () => {
      console.log('Pusher disconnected');
      this.setState('disconnected');
    });

    this.pusher.connection.bind('error', (error: any) => {
      console.error('Pusher error:', error);
      this.setState('error');
    });

    this.pusher.connection.bind('unavailable', () => {
      console.error('Pusher unavailable');
      this.setState('error');
    });
  }

  private setState(state: ConnectionState): void {
    this.currentState = state;
    this.connectionStateListeners.forEach(listener => {
      try {
        listener(state);
      } catch (error) {
        console.error('Error in connection state listener:', error);
      }
    });
  }

  disconnect(): void {
    if (this.echo) {
      this.echo.disconnect();
      this.echo = null;
    }
    this.pusher = null;
    this.channels.clear();
    this.setState('disconnected');
  }

  // Subscribe to channels and events
  subscribe(channelName: string, eventName: string, callback: (data: any) => void): () => void {
    if (!this.echo) {
      console.warn('Echo not initialized. Call connect() first.');
      return () => {};
    }

    let channel = this.channels.get(channelName);
    if (!channel) {
      channel = this.echo.channel(channelName);
      this.channels.set(channelName, channel);
    }

    channel.listen(eventName, callback);

    // Return unsubscribe function
    return () => {
      if (channel) {
        channel.stopListening(eventName, callback);
      }
    };
  }

  // Event subscription methods
  on(eventType: string, listener: (event: PusherEvent) => void): () => void {
    if (!this.listeners.has(eventType)) {
      this.listeners.set(eventType, new Set());
    }

    this.listeners.get(eventType)!.add(listener);

    // Return unsubscribe function
    return () => {
      const listeners = this.listeners.get(eventType);
      if (listeners) {
        listeners.delete(listener);
        if (listeners.size === 0) {
          this.listeners.delete(eventType);
        }
      }
    };
  }

  onConnectionState(listener: (state: ConnectionState) => void): () => void {
    this.connectionStateListeners.add(listener);

    // Return unsubscribe function
    return () => {
      this.connectionStateListeners.delete(listener);
    };
  }

  getConnectionState(): ConnectionState {
    return this.currentState;
  }

  isConnected(): boolean {
    return this.currentState === 'connected';
  }
}

// Singleton instance
const pusherService = new PusherService();

// React hooks for Pusher integration
export const usePusher = () => {
  const [connectionState, setConnectionState] = useState<ConnectionState>('disconnected');
  const pusherRef = useRef(pusherService);

  useEffect(() => {
    const service = pusherRef.current;

    // Subscribe to connection state changes
    const unsubscribeState = service.onConnectionState(setConnectionState);

    // Connect on mount
    service.connect();

    // Cleanup on unmount
    return () => {
      unsubscribeState();
    };
  }, []);

  const subscribe = useCallback((channelName: string, eventName: string, callback: (data: any) => void) => {
    return pusherRef.current.subscribe(channelName, eventName, callback);
  }, []);

  return {
    connectionState,
    isConnected: connectionState === 'connected',
    subscribe,
    connect: () => pusherRef.current.connect(),
    disconnect: () => pusherRef.current.disconnect(),
  };
};

// Specific hooks for antrian events
export const useAntrianUpdates = () => {
  const [antrianList, setAntrianList] = useState<AntrianData[]>([]);
  const [statusData, setStatusData] = useState<AntrianStatusResponse | null>(null);
  const { subscribe, isConnected } = usePusher();

  useEffect(() => {
    const unsubscribers: (() => void)[] = [];

    // Subscribe to antrian created events
    unsubscribers.push(
      subscribe('antrian-updates', 'AntrianCreated', (data: AntrianData) => {
        setAntrianList(prev => [...prev, data]);
      })
    );

    // Subscribe to antrian updated events
    unsubscribers.push(
      subscribe('antrian-updates', 'AntrianUpdated', (data: AntrianData) => {
        setAntrianList(prev =>
          prev.map(antrian =>
            antrian.id === data.id ? data : antrian
          )
        );
      })
    );

    // Subscribe to antrian called events
    unsubscribers.push(
      subscribe('antrian-updates', 'AntrianCalled', (data: { antrian: AntrianData; counter: string; petugas: string; voice_url?: string }) => {
        setAntrianList(prev =>
          prev.map(antrian =>
            antrian.id === data.antrian.id ? data.antrian : antrian
          )
        );
      })
    );

    // Subscribe to antrian completed events
    unsubscribers.push(
      subscribe('antrian-updates', 'AntrianCompleted', (data: AntrianData) => {
        setAntrianList(prev =>
          prev.map(antrian =>
            antrian.id === data.id ? data : antrian
          )
        );
      })
    );

    // Subscribe to status updates
    unsubscribers.push(
      subscribe('antrian-updates', 'StatusUpdate', (data: AntrianStatusResponse) => {
        setStatusData(data);
      })
    );

    // Cleanup subscriptions
    return () => {
      unsubscribers.forEach(unsubscribe => unsubscribe());
    };
  }, [subscribe]);

  return {
    antrianList,
    statusData,
    isConnected,
    setAntrianList,
    setStatusData,
  };
};

// Hook for voice announcements
export const useVoiceAnnouncements = () => {
  const { subscribe } = usePusher();
  const [currentAnnouncement, setCurrentAnnouncement] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = subscribe('antrian-updates', 'AntrianCalled', (data: { antrian: AntrianData; counter: string; petugas: string; voice_url?: string }) => {
      if (data.voice_url) {
        setCurrentAnnouncement(data.voice_url);

        // Auto-play announcement
        const audio = new Audio(data.voice_url);
        audio.play().catch(error => {
          console.error('Failed to play voice announcement:', error);
        });

        // Clear announcement after playing
        audio.onended = () => {
          setCurrentAnnouncement(null);
        };
      }
    });

    return unsubscribe;
  }, [subscribe]);

  return {
    currentAnnouncement,
    playAnnouncement: (url: string) => {
      const audio = new Audio(url);
      return audio.play();
    },
  };
};

export default pusherService;

// Legacy WebSocket compatibility exports
export const useWebSocket = usePusher;
export type WebSocketEvent = PusherEvent;
export const wsService = pusherService;
