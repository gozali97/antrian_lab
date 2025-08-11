import { useEffect, useRef, useState, useCallback } from 'react';
import { AntrianData, AntrianStatusResponse } from './api';

// WebSocket event types
export interface WebSocketEvent {
  type: 'antrian_created' | 'antrian_updated' | 'antrian_called' | 'antrian_completed' | 'status_update';
  data: any;
  timestamp: string;
}

export interface AntrianCreatedEvent extends WebSocketEvent {
  type: 'antrian_created';
  data: AntrianData;
}

export interface AntrianUpdatedEvent extends WebSocketEvent {
  type: 'antrian_updated';
  data: AntrianData;
}

export interface AntrianCalledEvent extends WebSocketEvent {
  type: 'antrian_called';
  data: {
    antrian: AntrianData;
    counter: string;
    petugas: string;
    voice_url?: string;
  };
}

export interface AntrianCompletedEvent extends WebSocketEvent {
  type: 'antrian_completed';
  data: AntrianData;
}

export interface StatusUpdateEvent extends WebSocketEvent {
  type: 'status_update';
  data: AntrianStatusResponse;
}

// WebSocket connection states
export type ConnectionState = 'connecting' | 'connected' | 'disconnected' | 'error';

// WebSocket service class
class WebSocketService {
  private ws: WebSocket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectInterval = 3000;
  private heartbeatInterval: NodeJS.Timeout | null = null;
  private listeners: Map<string, Set<(event: WebSocketEvent) => void>> = new Map();
  private connectionStateListeners: Set<(state: ConnectionState) => void> = new Set();
  private currentState: ConnectionState = 'disconnected';

  constructor(private url: string = 'ws://localhost:6001') {
    this.setupEventListeners();
  }

  private setupEventListeners() {
    // Setup global event listeners for cleanup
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
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      return;
    }

    this.setState('connecting');

    try {
      this.ws = new WebSocket(this.url);
      this.setupWebSocketHandlers();
    } catch (error) {
      console.error('WebSocket connection error:', error);
      this.setState('error');
      this.scheduleReconnect();
    }
  }

  private setupWebSocketHandlers(): void {
    if (!this.ws) return;

    this.ws.onopen = () => {
      console.log('WebSocket connected');
      this.setState('connected');
      this.reconnectAttempts = 0;
      this.startHeartbeat();
      
      // Subscribe to antrian updates
      this.send({
        type: 'subscribe',
        channel: 'antrian-updates'
      });
    };

    this.ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        this.handleMessage(data);
      } catch (error) {
        console.error('Error parsing WebSocket message:', error);
      }
    };

    this.ws.onclose = (event) => {
      console.log('WebSocket disconnected:', event.code, event.reason);
      this.setState('disconnected');
      this.stopHeartbeat();
      
      if (!event.wasClean && this.reconnectAttempts < this.maxReconnectAttempts) {
        this.scheduleReconnect();
      }
    };

    this.ws.onerror = (error) => {
      console.error('WebSocket error:', error);
      this.setState('error');
    };
  }

  private handleMessage(data: any): void {
    // Handle heartbeat response
    if (data.type === 'pong') {
      return;
    }

    // Handle subscription confirmation
    if (data.type === 'subscription_confirmed') {
      console.log('Subscribed to channel:', data.channel);
      return;
    }

    // Handle actual events
    if (data.type && data.data) {
      const event: WebSocketEvent = {
        type: data.type,
        data: data.data,
        timestamp: data.timestamp || new Date().toISOString()
      };

      this.notifyListeners(event);
    }
  }

  private notifyListeners(event: WebSocketEvent): void {
    // Notify specific event type listeners
    const typeListeners = this.listeners.get(event.type);
    if (typeListeners) {
      typeListeners.forEach(listener => {
        try {
          listener(event);
        } catch (error) {
          console.error('Error in WebSocket event listener:', error);
        }
      });
    }

    // Notify all event listeners
    const allListeners = this.listeners.get('*');
    if (allListeners) {
      allListeners.forEach(listener => {
        try {
          listener(event);
        } catch (error) {
          console.error('Error in WebSocket event listener:', error);
        }
      });
    }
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

  private startHeartbeat(): void {
    this.stopHeartbeat();
    this.heartbeatInterval = setInterval(() => {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.send({ type: 'ping' });
      }
    }, 30000); // Send ping every 30 seconds
  }

  private stopHeartbeat(): void {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
  }

  private scheduleReconnect(): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error('Max reconnection attempts reached');
      return;
    }

    this.reconnectAttempts++;
    const delay = this.reconnectInterval * Math.pow(2, this.reconnectAttempts - 1);
    
    console.log(`Attempting to reconnect in ${delay}ms (attempt ${this.reconnectAttempts})`);
    
    setTimeout(() => {
      this.connect();
    }, delay);
  }

  private send(data: any): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data));
    }
  }

  disconnect(): void {
    this.stopHeartbeat();
    if (this.ws) {
      this.ws.close(1000, 'Client disconnect');
      this.ws = null;
    }
    this.setState('disconnected');
  }

  // Event subscription methods
  on(eventType: string, listener: (event: WebSocketEvent) => void): () => void {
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
const wsService = new WebSocketService();

// React hooks for WebSocket integration
export const useWebSocket = () => {
  const [connectionState, setConnectionState] = useState<ConnectionState>('disconnected');
  const wsRef = useRef(wsService);

  useEffect(() => {
    const ws = wsRef.current;
    
    // Subscribe to connection state changes
    const unsubscribeState = ws.onConnectionState(setConnectionState);
    
    // Connect on mount
    ws.connect();
    
    // Cleanup on unmount
    return () => {
      unsubscribeState();
    };
  }, []);

  const subscribe = useCallback((eventType: string, listener: (event: WebSocketEvent) => void) => {
    return wsRef.current.on(eventType, listener);
  }, []);

  return {
    connectionState,
    isConnected: connectionState === 'connected',
    subscribe,
    connect: () => wsRef.current.connect(),
    disconnect: () => wsRef.current.disconnect(),
  };
};

// Specific hooks for antrian events
export const useAntrianUpdates = () => {
  const [antrianList, setAntrianList] = useState<AntrianData[]>([]);
  const [statusData, setStatusData] = useState<AntrianStatusResponse | null>(null);
  const { subscribe, isConnected } = useWebSocket();

  useEffect(() => {
    const unsubscribers: (() => void)[] = [];

    // Subscribe to antrian created events
    unsubscribers.push(
      subscribe('antrian_created', (event: AntrianCreatedEvent) => {
        setAntrianList(prev => [...prev, event.data]);
      })
    );

    // Subscribe to antrian updated events
    unsubscribers.push(
      subscribe('antrian_updated', (event: AntrianUpdatedEvent) => {
        setAntrianList(prev => 
          prev.map(antrian => 
            antrian.id === event.data.id ? event.data : antrian
          )
        );
      })
    );

    // Subscribe to antrian called events
    unsubscribers.push(
      subscribe('antrian_called', (event: AntrianCalledEvent) => {
        setAntrianList(prev => 
          prev.map(antrian => 
            antrian.id === event.data.antrian.id ? event.data.antrian : antrian
          )
        );
      })
    );

    // Subscribe to status updates
    unsubscribers.push(
      subscribe('status_update', (event: StatusUpdateEvent) => {
        setStatusData(event.data);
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
  const { subscribe } = useWebSocket();
  const [currentAnnouncement, setCurrentAnnouncement] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = subscribe('antrian_called', (event: AntrianCalledEvent) => {
      if (event.data.voice_url) {
        setCurrentAnnouncement(event.data.voice_url);
        
        // Auto-play announcement
        const audio = new Audio(event.data.voice_url);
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

export default wsService;