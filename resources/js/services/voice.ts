import { apiService } from './api';

// Voice configuration
export interface VoiceConfig {
  language: string;
  voice: string;
  speed: number;
  pitch: number;
  volume: number;
}

// Default voice configuration
const DEFAULT_VOICE_CONFIG: VoiceConfig = {
  language: 'id-ID', // Indonesian
  voice: 'id-ID-Standard-A',
  speed: 1.0,
  pitch: 0,
  volume: 0.8,
};

// Voice announcement templates
export const VOICE_TEMPLATES = {
  CALL_PATIENT: 'Nomor antrian {nomor} atas nama {nama}, silakan menuju ke {counter}',
  CALL_PATIENT_SIMPLE: 'Nomor antrian {nomor}, silakan menuju ke {counter}',
  WELCOME: 'Selamat datang di Laboratorium. Silakan ambil nomor antrian Anda',
  QUEUE_STATUS: 'Saat ini ada {jumlah} antrian yang sedang menunggu',
  BREAK_TIME: 'Pelayanan akan dilanjutkan pada pukul {waktu}',
  CLOSING_TIME: 'Pelayanan hari ini telah berakhir. Terima kasih',
};

// Voice service class
class VoiceService {
  private config: VoiceConfig = { ...DEFAULT_VOICE_CONFIG };
  private isSupported: boolean = false;
  private synthesis: SpeechSynthesis | null = null;
  private voices: SpeechSynthesisVoice[] = [];

  constructor() {
    this.initializeVoiceService();
  }

  private initializeVoiceService(): void {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.synthesis = window.speechSynthesis;
      this.isSupported = true;
      this.loadVoices();
    } else {
      console.warn('Speech synthesis not supported in this browser');
    }
  }

  private loadVoices(): void {
    if (!this.synthesis) return;

    const updateVoices = () => {
      this.voices = this.synthesis!.getVoices();
      console.log('Available voices:', this.voices.map(v => ({ name: v.name, lang: v.lang })));
    };

    updateVoices();
    
    // Some browsers load voices asynchronously
    if (this.voices.length === 0) {
      this.synthesis.onvoiceschanged = updateVoices;
    }
  }

  // Get available voices for Indonesian
  getIndonesianVoices(): SpeechSynthesisVoice[] {
    return this.voices.filter(voice => 
      voice.lang.startsWith('id') || 
      voice.lang.startsWith('ID') ||
      voice.name.toLowerCase().includes('indonesia')
    );
  }

  // Update voice configuration
  updateConfig(newConfig: Partial<VoiceConfig>): void {
    this.config = { ...this.config, ...newConfig };
  }

  // Get current configuration
  getConfig(): VoiceConfig {
    return { ...this.config };
  }

  // Text-to-speech using browser API
  async speakText(text: string, config?: Partial<VoiceConfig>): Promise<void> {
    if (!this.isSupported || !this.synthesis) {
      throw new Error('Speech synthesis not supported');
    }

    const finalConfig = { ...this.config, ...config };
    
    return new Promise((resolve, reject) => {
      const utterance = new SpeechSynthesisUtterance(text);
      
      // Find appropriate voice
      const voice = this.voices.find(v => v.name === finalConfig.voice) ||
                   this.getIndonesianVoices()[0] ||
                   this.voices[0];
      
      if (voice) {
        utterance.voice = voice;
      }
      
      utterance.lang = finalConfig.language;
      utterance.rate = finalConfig.speed;
      utterance.pitch = finalConfig.pitch;
      utterance.volume = finalConfig.volume;
      
      utterance.onend = () => resolve();
      utterance.onerror = (event) => reject(new Error(`Speech synthesis error: ${event.error}`));
      
      // Cancel any ongoing speech
      this.synthesis!.cancel();
      
      // Start speaking
      this.synthesis!.speak(utterance);
    });
  }

  // Generate announcement using Google TTS API
  async generateAnnouncement(data: {
    nomor_antrian: string;
    counter: string;
    nama?: string;
    template?: keyof typeof VOICE_TEMPLATES;
  }): Promise<string> {
    try {
      const response = await apiService.voice.generateAnnouncement({
        nomor_antrian: data.nomor_antrian,
        counter: data.counter,
        nama: data.nama,
      });
      
      return response.data.data?.audio_url || '';
    } catch (error) {
      console.error('Failed to generate announcement:', error);
      throw error;
    }
  }

  // Play announcement from URL
  async playAnnouncement(audioUrl: string): Promise<void> {
    try {
      await apiService.voice.playAnnouncement(audioUrl);
    } catch (error) {
      console.error('Failed to play announcement:', error);
      throw error;
    }
  }

  // Generate and play announcement
  async announcePatient(data: {
    nomor_antrian: string;
    counter: string;
    nama?: string;
    useGoogleTTS?: boolean;
  }): Promise<void> {
    try {
      if (data.useGoogleTTS) {
        // Use Google TTS API
        const audioUrl = await this.generateAnnouncement(data);
        await this.playAnnouncement(audioUrl);
      } else {
        // Use browser speech synthesis
        const template = data.nama ? VOICE_TEMPLATES.CALL_PATIENT : VOICE_TEMPLATES.CALL_PATIENT_SIMPLE;
        const text = this.formatTemplate(template, {
          nomor: data.nomor_antrian,
          nama: data.nama || '',
          counter: data.counter,
        });
        
        await this.speakText(text);
      }
    } catch (error) {
      console.error('Failed to announce patient:', error);
      throw error;
    }
  }

  // Format template with data
  private formatTemplate(template: string, data: Record<string, string>): string {
    let formatted = template;
    Object.entries(data).forEach(([key, value]) => {
      formatted = formatted.replace(new RegExp(`{${key}}`, 'g'), value);
    });
    return formatted;
  }

  // Announce queue status
  async announceQueueStatus(totalWaiting: number): Promise<void> {
    const text = this.formatTemplate(VOICE_TEMPLATES.QUEUE_STATUS, {
      jumlah: totalWaiting.toString(),
    });
    
    try {
      await this.speakText(text);
    } catch (error) {
      console.error('Failed to announce queue status:', error);
      throw error;
    }
  }

  // Stop current speech
  stopSpeech(): void {
    if (this.synthesis) {
      this.synthesis.cancel();
    }
  }

  // Check if currently speaking
  isSpeaking(): boolean {
    return this.synthesis ? this.synthesis.speaking : false;
  }

  // Test voice functionality
  async testVoice(text: string = 'Ini adalah tes suara sistem antrian laboratorium'): Promise<void> {
    try {
      await this.speakText(text);
      console.log('Voice test completed successfully');
    } catch (error) {
      console.error('Voice test failed:', error);
      throw error;
    }
  }

  // Get voice capabilities
  getCapabilities(): {
    browserTTS: boolean;
    googleTTS: boolean;
    availableVoices: number;
    indonesianVoices: number;
  } {
    return {
      browserTTS: this.isSupported,
      googleTTS: true, // Assuming API is available
      availableVoices: this.voices.length,
      indonesianVoices: this.getIndonesianVoices().length,
    };
  }
}

// Singleton instance
const voiceService = new VoiceService();

// React hook for voice functionality
import { useState, useCallback, useEffect } from 'react';

export const useVoice = () => {
  const [isSupported, setIsSupported] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [config, setConfig] = useState<VoiceConfig>(DEFAULT_VOICE_CONFIG);

  useEffect(() => {
    const capabilities = voiceService.getCapabilities();
    setIsSupported(capabilities.browserTTS);
    setVoices(voiceService.getIndonesianVoices());
    
    // Update speaking status periodically
    const interval = setInterval(() => {
      setIsSpeaking(voiceService.isSpeaking());
    }, 100);

    return () => clearInterval(interval);
  }, []);

  const speak = useCallback(async (text: string, customConfig?: Partial<VoiceConfig>) => {
    try {
      await voiceService.speakText(text, customConfig);
    } catch (error) {
      console.error('Speech failed:', error);
      throw error;
    }
  }, []);

  const announcePatient = useCallback(async (data: {
    nomor_antrian: string;
    counter: string;
    nama?: string;
    useGoogleTTS?: boolean;
  }) => {
    try {
      await voiceService.announcePatient(data);
    } catch (error) {
      console.error('Patient announcement failed:', error);
      throw error;
    }
  }, []);

  const stopSpeech = useCallback(() => {
    voiceService.stopSpeech();
  }, []);

  const updateConfig = useCallback((newConfig: Partial<VoiceConfig>) => {
    voiceService.updateConfig(newConfig);
    setConfig(voiceService.getConfig());
  }, []);

  const testVoice = useCallback(async (text?: string) => {
    try {
      await voiceService.testVoice(text);
    } catch (error) {
      console.error('Voice test failed:', error);
      throw error;
    }
  }, []);

  return {
    isSupported,
    isSpeaking,
    voices,
    config,
    speak,
    announcePatient,
    stopSpeech,
    updateConfig,
    testVoice,
    capabilities: voiceService.getCapabilities(),
  };
};

export default voiceService;