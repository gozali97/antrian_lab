import { renderHook, act } from '@testing-library/react';
import { useVoice, VoiceService } from '../resources/js/services/voice';

// Mock SpeechSynthesis
const mockSpeak = jest.fn();
const mockCancel = jest.fn();
const mockGetVoices = jest.fn();

Object.defineProperty(window, 'speechSynthesis', {
  writable: true,
  value: {
    speak: mockSpeak,
    cancel: mockCancel,
    pause: jest.fn(),
    resume: jest.fn(),
    getVoices: mockGetVoices,
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
  }
});

// Mock Audio
const mockAudioPlay = jest.fn();
const mockAudioPause = jest.fn();
const mockAudioLoad = jest.fn();

global.Audio = jest.fn().mockImplementation(() => ({
  play: mockAudioPlay.mockResolvedValue(undefined),
  pause: mockAudioPause,
  load: mockAudioLoad,
  addEventListener: jest.fn(),
  removeEventListener: jest.fn(),
  currentTime: 0,
  duration: 0,
  volume: 1,
}));

// Mock fetch for Google TTS
const mockFetch = jest.fn();
global.fetch = mockFetch;

describe('Voice Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGetVoices.mockReturnValue([
      { name: 'Google Indonesian', lang: 'id-ID', voiceURI: 'Google Indonesian' },
      { name: 'Google US English', lang: 'en-US', voiceURI: 'Google US English' }
    ]);
  });

  describe('VoiceService Class', () => {
    let voiceService: VoiceService;

    beforeEach(() => {
      voiceService = new VoiceService();
    });

    it('should initialize with default configuration', () => {
      expect(voiceService.isSupported()).toBe(true);
    });

    it('should update configuration', () => {
      const newConfig = {
        volume: 0.8,
        rate: 1.2,
        pitch: 1.1,
        language: 'en-US' as const
      };

      voiceService.updateConfig(newConfig);
      
      // Configuration should be updated (we can't directly test private properties,
      // but we can test the behavior)
      expect(() => voiceService.updateConfig(newConfig)).not.toThrow();
    });

    it('should speak text using browser TTS', async () => {
      const text = 'Hello World';
      
      await voiceService.speak(text);
      
      expect(mockSpeak).toHaveBeenCalledWith(
        expect.objectContaining({
          text: text
        })
      );
    });

    it('should speak text using Google TTS when enabled', async () => {
      const text = 'Hello World';
      const mockAudioUrl = 'blob:audio-url';
      
      // Mock successful Google TTS response
      mockFetch.mockResolvedValueOnce({
        ok: true,
        blob: async () => new Blob(['audio data'], { type: 'audio/mp3' })
      });
      
      // Mock URL.createObjectURL
      global.URL.createObjectURL = jest.fn().mockReturnValue(mockAudioUrl);
      
      await voiceService.speak(text, { useGoogleTTS: true });
      
      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('texttospeech.googleapis.com'),
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            'Content-Type': 'application/json'
          })
        })
      );
    });

    it('should fallback to browser TTS when Google TTS fails', async () => {
      const text = 'Hello World';
      
      // Mock failed Google TTS response
      mockFetch.mockRejectedValueOnce(new Error('Network error'));
      
      await voiceService.speak(text, { useGoogleTTS: true });
      
      // Should fallback to browser TTS
      expect(mockSpeak).toHaveBeenCalledWith(
        expect.objectContaining({
          text: text
        })
      );
    });

    it('should stop current speech', () => {
      voiceService.stop();
      
      expect(mockCancel).toHaveBeenCalled();
    });

    it('should get available voices', () => {
      const voices = voiceService.getVoices();
      
      expect(mockGetVoices).toHaveBeenCalled();
      expect(voices).toHaveLength(2);
    });

    it('should announce patient with template', async () => {
      const patientData = {
        nomor_antrian: 'A001',
        counter: '1',
        nama: 'John Doe'
      };
      
      await voiceService.announcePatient(patientData);
      
      expect(mockSpeak).toHaveBeenCalledWith(
        expect.objectContaining({
          text: expect.stringContaining('A001')
        })
      );
    });

    it('should announce queue status', async () => {
      const statusData = {
        total_waiting: 5,
        current_queue: 'A003',
        estimated_time: 15
      };
      
      await voiceService.announceQueueStatus(statusData);
      
      expect(mockSpeak).toHaveBeenCalledWith(
        expect.objectContaining({
          text: expect.stringContaining('5')
        })
      );
    });
  });

  describe('useVoice Hook', () => {
    it('should initialize with voice support detection', () => {
      const { result } = renderHook(() => useVoice());
      
      expect(result.current.isSupported).toBe(true);
      expect(result.current.isPlaying).toBe(false);
    });

    it('should speak text', async () => {
      const { result } = renderHook(() => useVoice());
      
      await act(async () => {
        await result.current.speak('Hello World');
      });
      
      expect(mockSpeak).toHaveBeenCalled();
    });

    it('should stop speech', () => {
      const { result } = renderHook(() => useVoice());
      
      act(() => {
        result.current.stop();
      });
      
      expect(mockCancel).toHaveBeenCalled();
    });

    it('should update configuration', () => {
      const { result } = renderHook(() => useVoice());
      
      act(() => {
        result.current.updateConfig({
          volume: 0.8,
          language: 'en-US'
        });
      });
      
      // Should not throw error
      expect(() => result.current.updateConfig({ volume: 0.8 })).not.toThrow();
    });

    it('should announce patient', async () => {
      const { result } = renderHook(() => useVoice());
      
      const patientData = {
        nomor_antrian: 'A001',
        counter: '1',
        nama: 'John Doe'
      };
      
      await act(async () => {
        await result.current.announcePatient(patientData);
      });
      
      expect(mockSpeak).toHaveBeenCalled();
    });

    it('should announce queue status', async () => {
      const { result } = renderHook(() => useVoice());
      
      const statusData = {
        total_waiting: 5,
        current_queue: 'A003',
        estimated_time: 15
      };
      
      await act(async () => {
        await result.current.announceQueueStatus(statusData);
      });
      
      expect(mockSpeak).toHaveBeenCalled();
    });

    it('should get available voices', () => {
      const { result } = renderHook(() => useVoice());
      
      const voices = result.current.getVoices();
      
      expect(voices).toHaveLength(2);
      expect(voices[0].lang).toBe('id-ID');
    });

    it('should handle playing state', async () => {
      const { result } = renderHook(() => useVoice());
      
      // Mock speech synthesis events
      let onStartCallback: (() => void) | null = null;
      let onEndCallback: (() => void) | null = null;
      
      mockSpeak.mockImplementation((utterance: any) => {
        onStartCallback = utterance.onstart;
        onEndCallback = utterance.onend;
        
        // Simulate speech start
        if (onStartCallback) {
          setTimeout(() => onStartCallback!(), 10);
        }
        
        // Simulate speech end
        if (onEndCallback) {
          setTimeout(() => onEndCallback!(), 50);
        }
      });
      
      await act(async () => {
        const promise = result.current.speak('Hello World');
        
        // Wait for speech to start
        await new Promise(resolve => setTimeout(resolve, 20));
        expect(result.current.isPlaying).toBe(true);
        
        // Wait for speech to end
        await promise;
        await new Promise(resolve => setTimeout(resolve, 60));
      });
      
      expect(result.current.isPlaying).toBe(false);
    });
  });

  describe('Voice Templates', () => {
    let voiceService: VoiceService;

    beforeEach(() => {
      voiceService = new VoiceService();
    });

    it('should generate correct Indonesian announcement', async () => {
      const patientData = {
        nomor_antrian: 'A001',
        counter: '1',
        nama: 'John Doe'
      };
      
      await voiceService.announcePatient(patientData);
      
      const spokenText = mockSpeak.mock.calls[0][0].text;
      expect(spokenText).toContain('A001');
      expect(spokenText).toContain('counter 1');
    });

    it('should generate correct English announcement', async () => {
      voiceService.updateConfig({ language: 'en-US' });
      
      const patientData = {
        nomor_antrian: 'A001',
        counter: '1',
        nama: 'John Doe'
      };
      
      await voiceService.announcePatient(patientData);
      
      const spokenText = mockSpeak.mock.calls[0][0].text;
      expect(spokenText).toContain('A001');
      expect(spokenText).toContain('counter 1');
    });

    it('should handle missing patient name gracefully', async () => {
      const patientData = {
        nomor_antrian: 'A001',
        counter: '1'
      };
      
      await voiceService.announcePatient(patientData);
      
      expect(mockSpeak).toHaveBeenCalled();
      const spokenText = mockSpeak.mock.calls[0][0].text;
      expect(spokenText).toContain('A001');
    });
  });

  describe('Error Handling', () => {
    let voiceService: VoiceService;

    beforeEach(() => {
      voiceService = new VoiceService();
    });

    it('should handle speech synthesis errors gracefully', async () => {
      mockSpeak.mockImplementation((utterance: any) => {
        if (utterance.onerror) {
          setTimeout(() => utterance.onerror(new Error('Speech error')), 10);
        }
      });
      
      await expect(voiceService.speak('Hello World')).resolves.not.toThrow();
    });

    it('should handle unsupported browser gracefully', () => {
      // Temporarily remove speechSynthesis
      const originalSpeechSynthesis = window.speechSynthesis;
      delete (window as any).speechSynthesis;
      
      const voiceServiceUnsupported = new VoiceService();
      expect(voiceServiceUnsupported.isSupported()).toBe(false);
      
      // Restore speechSynthesis
      (window as any).speechSynthesis = originalSpeechSynthesis;
    });
  });