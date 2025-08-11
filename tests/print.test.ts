import { renderHook, act } from '@testing-library/react';
import { usePrint, PrintService } from '../resources/js/services/print';
import { AntrianData } from '../resources/js/services/api';

// Mock window.print
const mockPrint = jest.fn();
Object.defineProperty(window, 'print', {
  writable: true,
  value: mockPrint,
});

// Mock fetch for thermal printer API
const mockFetch = jest.fn();
global.fetch = mockFetch;

// Mock document methods
const mockCreateElement = jest.fn();
const mockAppendChild = jest.fn();
const mockRemoveChild = jest.fn();
const mockGetElementById = jest.fn();

Object.defineProperty(document, 'createElement', {
  writable: true,
  value: mockCreateElement,
});

Object.defineProperty(document.body, 'appendChild', {
  writable: true,
  value: mockAppendChild,
});

Object.defineProperty(document.body, 'removeChild', {
  writable: true,
  value: mockRemoveChild,
});

Object.defineProperty(document, 'getElementById', {
  writable: true,
  value: mockGetElementById,
});

describe('Print Service', () => {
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

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Mock DOM element
    const mockElement = {
      innerHTML: '',
      style: {},
      contentWindow: {
        print: mockPrint,
        document: {
          write: jest.fn(),
          close: jest.fn()
        }
      }
    };
    
    mockCreateElement.mockReturnValue(mockElement);
    mockGetElementById.mockReturnValue(mockElement);
  });

  describe('PrintService Class', () => {
    let printService: PrintService;

    beforeEach(() => {
      printService = new PrintService();
    });

    it('should initialize with default configuration', () => {
      expect(printService).toBeDefined();
    });

    it('should generate CSS for different paper sizes', () => {
      const cssA4 = printService.generateCSS('A4');
      const cssA5 = printService.generateCSS('A5');
      const cssThermal = printService.generateCSS('thermal');
      
      expect(cssA4).toContain('210mm');
      expect(cssA5).toContain('148mm');
      expect(cssThermal).toContain('80mm');
    });

    it('should generate HTML for queue ticket', () => {
      const html = printService.generateTicketHTML(mockAntrianData);
      
      expect(html).toContain('A001');
      expect(html).toContain('John Doe');
      expect(html).toContain('Darah Lengkap');
      expect(html).toContain('081234567890');
    });

    it('should generate HTML for queue list', () => {
      const antrianList = [mockAntrianData];
      const html = printService.generateQueueListHTML(antrianList);
      
      expect(html).toContain('Daftar Antrian');
      expect(html).toContain('A001');
      expect(html).toContain('John Doe');
      expect(html).toContain('menunggu');
    });

    it('should print using browser API', async () => {
      await printService.printWithBrowser(mockAntrianData, 'ticket');
      
      expect(mockCreateElement).toHaveBeenCalledWith('iframe');
      expect(mockAppendChild).toHaveBeenCalled();
      
      // Should eventually call print and cleanup
      setTimeout(() => {
        expect(mockPrint).toHaveBeenCalled();
        expect(mockRemoveChild).toHaveBeenCalled();
      }, 100);
    });

    it('should print queue list using browser API', async () => {
      const antrianList = [mockAntrianData];
      await printService.printWithBrowser(antrianList, 'list');
      
      expect(mockCreateElement).toHaveBeenCalledWith('iframe');
      expect(mockAppendChild).toHaveBeenCalled();
    });

    it('should print using thermal printer', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true, message: 'Print successful' })
      });
      
      const result = await printService.printWithThermal(mockAntrianData, 'ticket');
      
      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/print/thermal'),
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            'Content-Type': 'application/json'
          })
        })
      );
      
      expect(result.success).toBe(true);
    });

    it('should handle thermal printer errors', async () => {
      mockFetch.mockRejectedValueOnce(new Error('Printer not connected'));
      
      const result = await printService.printWithThermal(mockAntrianData, 'ticket');
      
      expect(result.success).toBe(false);
      expect(result.error).toContain('Printer not connected');
    });

    it('should generate ESC/POS commands for ticket', () => {
      const commands = printService.generateESCPOSCommands(mockAntrianData, 'ticket');
      
      expect(commands).toContain('A001');
      expect(commands).toContain('John Doe');
      expect(commands).toContain('Darah Lengkap');
    });

    it('should generate ESC/POS commands for list', () => {
      const antrianList = [mockAntrianData];
      const commands = printService.generateESCPOSCommands(antrianList, 'list');
      
      expect(commands).toContain('DAFTAR ANTRIAN');
      expect(commands).toContain('A001');
      expect(commands).toContain('John Doe');
    });
  });

  describe('usePrint Hook', () => {
    it('should initialize with default state', () => {
      const { result } = renderHook(() => usePrint());
      
      expect(result.current.isSupported).toBe(true);
      expect(result.current.isPrinting).toBe(false);
      expect(result.current.lastPrintResult).toBeNull();
    });

    it('should print ticket using browser', async () => {
      const { result } = renderHook(() => usePrint());
      
      await act(async () => {
        await result.current.printTicket(mockAntrianData, 'browser');
      });
      
      expect(mockCreateElement).toHaveBeenCalled();
    });

    it('should print ticket using thermal printer', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true, message: 'Print successful' })
      });
      
      const { result } = renderHook(() => usePrint());
      
      await act(async () => {
        await result.current.printTicket(mockAntrianData, 'thermal');
      });
      
      expect(mockFetch).toHaveBeenCalled();
      expect(result.current.lastPrintResult?.success).toBe(true);
    });

    it('should print queue list', async () => {
      const { result } = renderHook(() => usePrint());
      const antrianList = [mockAntrianData];
      
      await act(async () => {
        await result.current.printQueueList(antrianList, 'browser');
      });
      
      expect(mockCreateElement).toHaveBeenCalled();
    });

    it('should handle printing state', async () => {
      const { result } = renderHook(() => usePrint());
      
      const printPromise = act(async () => {
        return result.current.printTicket(mockAntrianData, 'browser');
      });
      
      // Should be printing
      expect(result.current.isPrinting).toBe(true);
      
      await printPromise;
      
      // Should finish printing
      expect(result.current.isPrinting).toBe(false);
    });

    it('should handle print errors', async () => {
      mockFetch.mockRejectedValueOnce(new Error('Printer error'));
      
      const { result } = renderHook(() => usePrint());
      
      await act(async () => {
        await result.current.printTicket(mockAntrianData, 'thermal');
      });
      
      expect(result.current.lastPrintResult?.success).toBe(false);
      expect(result.current.lastPrintResult?.error).toContain('Printer error');
    });

    it('should update configuration', () => {
      const { result } = renderHook(() => usePrint());
      
      act(() => {
        result.current.updateConfig({
          paperSize: 'A5',
          thermalPrinterUrl: 'http://localhost:9100'
        });
      });
      
      // Should not throw error
      expect(() => result.current.updateConfig({ paperSize: 'A4' })).not.toThrow();
    });

    it('should check printer status', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ 
          success: true, 
          status: 'online',
          printerName: 'Thermal Printer',
          paperStatus: 'ok'
        })
      });
      
      const { result } = renderHook(() => usePrint());
      
      await act(async () => {
        await result.current.checkPrinterStatus();
      });
      
      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/print/status')
      );
    });
  });

  describe('Print Templates', () => {
    let printService: PrintService;

    beforeEach(() => {
      printService = new PrintService();
    });

    it('should include all required information in ticket template', () => {
      const html = printService.generateTicketHTML(mockAntrianData);
      
      expect(html).toContain('TIKET ANTRIAN');
      expect(html).toContain('A001');
      expect(html).toContain('John Doe');
      expect(html).toContain('081234567890');
      expect(html).toContain('Darah Lengkap');
      expect(html).toContain('Rp 50.000');
      expect(html).toContain('30 menit');
    });

    it('should format currency correctly', () => {
      const html = printService.generateTicketHTML(mockAntrianData);
      
      expect(html).toContain('Rp 50.000');
    });

    it('should format date correctly', () => {
      const html = printService.generateTicketHTML(mockAntrianData);
      
      expect(html).toMatch(/\d{2}\/\d{2}\/\d{4}/);
    });

    it('should include QR code placeholder', () => {
      const html = printService.generateTicketHTML(mockAntrianData);
      
      expect(html).toContain('QR Code');
    });

    it('should handle missing optional data gracefully', () => {
      const incompleteData = {
        ...mockAntrianData,
        jenis_pemeriksaan: undefined
      };
      
      const html = printService.generateTicketHTML(incompleteData);
      
      expect(html).toContain('A001');
      expect(html).toContain('John Doe');
      // Should not crash
    });
  });

  describe('ESC/POS Commands', () => {
    let printService: PrintService;

    beforeEach(() => {
      printService = new PrintService();
    });

    it('should generate proper ESC/POS formatting commands', () => {
      const commands = printService.generateESCPOSCommands(mockAntrianData, 'ticket');
      
      // Should contain ESC/POS control characters
      expect(commands).toContain('\x1B@'); // Initialize
      expect(commands).toContain('\x1Ba\x01'); // Center align
      expect(commands).toContain('\x1D!\x11'); // Double size
      expect(commands).toContain('\x0A'); // Line feed
    });

    it('should include cut command at the end', () => {
      const commands = printService.generateESCPOSCommands(mockAntrianData, 'ticket');
      
      expect(commands).toContain('\x1DVA'); // Cut paper
    });

    it('should format text properly for thermal printer width', () => {
      const commands = printService.generateESCPOSCommands(mockAntrianData, 'ticket');
      
      // Should not have lines longer than thermal printer width (typically 32-48 chars)
      const lines = commands.split('\x0A');
      const textLines = lines.filter(line => !line.includes('\x1B') && !line.includes('\x1D'));
      
      textLines.forEach(line => {
        expect(line.length).toBeLessThanOrEqual(48);
      });
    });
  });

  describe('Error Handling', () => {
    let printService: PrintService;

    beforeEach(() => {
      printService = new PrintService();
    });

    it('should handle browser print errors gracefully', async () => {
      mockPrint.mockImplementation(() => {
        throw new Error('Print dialog cancelled');
      });
      
      await expect(
        printService.printWithBrowser(mockAntrianData, 'ticket')
      ).resolves.not.toThrow();
    });

    it('should handle thermal printer connection errors', async () => {
      mockFetch.mockRejectedValueOnce(new Error('Connection refused'));
      
      const result = await printService.printWithThermal(mockAntrianData, 'ticket');
      
      expect(result.success).toBe(false);
      expect(result.error).toContain('Connection refused');
    });

    it('should handle invalid data gracefully', () => {
      const invalidData = null as any;
      
      expect(() => {
        printService.generateTicketHTML(invalidData);
      }).not.toThrow();
    });
  });
});