import { apiService, AntrianData } from './api';

// Print configuration
export interface PrintConfig {
  paperSize: 'A4' | 'A5' | 'thermal-80mm' | 'thermal-58mm';
  orientation: 'portrait' | 'landscape';
  margins: {
    top: number;
    right: number;
    bottom: number;
    left: number;
  };
  fontSize: number;
  fontFamily: string;
  includeLogo: boolean;
  includeQR: boolean;
}

// Default print configurations
const DEFAULT_PRINT_CONFIG: PrintConfig = {
  paperSize: 'thermal-80mm',
  orientation: 'portrait',
  margins: { top: 10, right: 10, bottom: 10, left: 10 },
  fontSize: 12,
  fontFamily: 'Arial, sans-serif',
  includeLogo: true,
  includeQR: true,
};

const A4_PRINT_CONFIG: PrintConfig = {
  paperSize: 'A4',
  orientation: 'portrait',
  margins: { top: 20, right: 20, bottom: 20, left: 20 },
  fontSize: 14,
  fontFamily: 'Arial, sans-serif',
  includeLogo: true,
  includeQR: true,
};

// Thermal printer ESC/POS commands
const ESC_POS = {
  INIT: '\x1B\x40', // Initialize printer
  ALIGN_CENTER: '\x1B\x61\x01', // Center alignment
  ALIGN_LEFT: '\x1B\x61\x00', // Left alignment
  ALIGN_RIGHT: '\x1B\x61\x02', // Right alignment
  BOLD_ON: '\x1B\x45\x01', // Bold on
  BOLD_OFF: '\x1B\x45\x00', // Bold off
  UNDERLINE_ON: '\x1B\x2D\x01', // Underline on
  UNDERLINE_OFF: '\x1B\x2D\x00', // Underline off
  DOUBLE_HEIGHT: '\x1B\x21\x10', // Double height
  NORMAL_SIZE: '\x1B\x21\x00', // Normal size
  CUT_PAPER: '\x1D\x56\x00', // Cut paper
  FEED_LINE: '\x0A', // Line feed
  FEED_LINES: (n: number) => '\x1B\x64' + String.fromCharCode(n), // Feed n lines
};

// Print service class
class PrintService {
  private config: PrintConfig = { ...DEFAULT_PRINT_CONFIG };
  private thermalPrinters: string[] = [];

  constructor() {
    this.detectThermalPrinters();
  }

  // Detect available thermal printers
  private async detectThermalPrinters(): Promise<void> {
    try {
      // This would typically use a native app or browser extension
      // For now, we'll simulate common thermal printer names
      this.thermalPrinters = [
        'EPSON TM-T20II',
        'EPSON TM-T82',
        'Star TSP143',
        'Zebra ZD220',
        'Generic Thermal Printer'
      ];
    } catch (error) {
      console.warn('Could not detect thermal printers:', error);
    }
  }

  // Update print configuration
  updateConfig(newConfig: Partial<PrintConfig>): void {
    this.config = { ...this.config, ...newConfig };
  }

  // Get current configuration
  getConfig(): PrintConfig {
    return { ...this.config };
  }

  // Get available thermal printers
  getThermalPrinters(): string[] {
    return [...this.thermalPrinters];
  }

  // Generate print CSS for browser printing
  private generatePrintCSS(config: PrintConfig): string {
    const { paperSize, orientation, margins, fontSize, fontFamily } = config;
    
    let paperWidth = '80mm';
    let paperHeight = 'auto';
    
    switch (paperSize) {
      case 'A4':
        paperWidth = '210mm';
        paperHeight = '297mm';
        break;
      case 'A5':
        paperWidth = '148mm';
        paperHeight = '210mm';
        break;
      case 'thermal-80mm':
        paperWidth = '80mm';
        paperHeight = 'auto';
        break;
      case 'thermal-58mm':
        paperWidth = '58mm';
        paperHeight = 'auto';
        break;
    }

    return `
      @media print {
        @page {
          size: ${paperWidth} ${paperHeight};
          margin: ${margins.top}mm ${margins.right}mm ${margins.bottom}mm ${margins.left}mm;
        }
        
        body {
          font-family: ${fontFamily};
          font-size: ${fontSize}px;
          line-height: 1.4;
          color: #000;
          background: #fff;
        }
        
        .print-container {
          width: 100%;
          max-width: none;
        }
        
        .no-print {
          display: none !important;
        }
        
        .print-header {
          text-align: center;
          margin-bottom: 20px;
        }
        
        .print-logo {
          max-width: 100px;
          height: auto;
        }
        
        .print-title {
          font-size: ${fontSize + 4}px;
          font-weight: bold;
          margin: 10px 0;
        }
        
        .print-content {
          margin: 20px 0;
        }
        
        .print-row {
          display: flex;
          justify-content: space-between;
          margin: 5px 0;
          border-bottom: 1px dotted #ccc;
          padding-bottom: 2px;
        }
        
        .print-label {
          font-weight: bold;
        }
        
        .print-value {
          text-align: right;
        }
        
        .print-queue-number {
          font-size: ${fontSize + 8}px;
          font-weight: bold;
          text-align: center;
          border: 2px solid #000;
          padding: 10px;
          margin: 20px 0;
        }
        
        .print-qr-code {
          text-align: center;
          margin: 20px 0;
        }
        
        .print-footer {
          text-align: center;
          margin-top: 20px;
          font-size: ${fontSize - 2}px;
          border-top: 1px solid #ccc;
          padding-top: 10px;
        }
      }
    `;
  }

  // Generate ticket HTML
  private generateTicketHTML(antrian: AntrianData, config: PrintConfig): string {
    const currentDate = new Date().toLocaleDateString('id-ID');
    const currentTime = new Date().toLocaleTimeString('id-ID');
    
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Tiket Antrian - ${antrian.nomor_antrian}</title>
        <style>
          ${this.generatePrintCSS(config)}
        </style>
      </head>
      <body>
        <div class="print-container">
          ${config.includeLogo ? `
            <div class="print-header">
              <img src="/images/logo.png" alt="Logo" class="print-logo" />
              <div class="print-title">LABORATORIUM KLINIK</div>
              <div>Jl. Contoh No. 123, Kota</div>
              <div>Telp: (021) 1234567</div>
            </div>
          ` : ''}
          
          <div class="print-content">
            <div class="print-queue-number">
              NOMOR ANTRIAN<br>
              ${antrian.nomor_antrian}
            </div>
            
            <div class="print-row">
              <span class="print-label">Nama:</span>
              <span class="print-value">${antrian.nama}</span>
            </div>
            
            <div class="print-row">
              <span class="print-label">NIK:</span>
              <span class="print-value">${antrian.nik}</span>
            </div>
            
            <div class="print-row">
              <span class="print-label">Pemeriksaan:</span>
              <span class="print-value">${antrian.jenis_pemeriksaan?.nama || '-'}</span>
            </div>
            
            <div class="print-row">
              <span class="print-label">Tanggal:</span>
              <span class="print-value">${currentDate}</span>
            </div>
            
            <div class="print-row">
              <span class="print-label">Waktu Daftar:</span>
              <span class="print-value">${currentTime}</span>
            </div>
            
            <div class="print-row">
              <span class="print-label">Status:</span>
              <span class="print-value">${antrian.status.toUpperCase()}</span>
            </div>
          </div>
          
          ${config.includeQR ? `
            <div class="print-qr-code">
              <img src="https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${antrian.nomor_antrian}" alt="QR Code" />
              <div>Scan untuk cek status</div>
            </div>
          ` : ''}
          
          <div class="print-footer">
            <div>Harap simpan tiket ini</div>
            <div>Estimasi waktu: ${antrian.jenis_pemeriksaan?.estimasi_waktu || 30} menit</div>
            <div>Terima kasih atas kunjungan Anda</div>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  // Print ticket using browser print API
  async printTicket(antrian: AntrianData, config?: Partial<PrintConfig>): Promise<void> {
    const finalConfig = { ...this.config, ...config };
    
    try {
      const ticketHTML = this.generateTicketHTML(antrian, finalConfig);
      
      // Create a new window for printing
      const printWindow = window.open('', '_blank', 'width=800,height=600');
      
      if (!printWindow) {
        throw new Error('Could not open print window. Please allow popups.');
      }
      
      printWindow.document.write(ticketHTML);
      printWindow.document.close();
      
      // Wait for content to load
      await new Promise<void>((resolve) => {
        printWindow.onload = () => {
          setTimeout(() => {
            printWindow.print();
            printWindow.close();
            resolve();
          }, 500);
        };
      });
      
    } catch (error) {
      console.error('Failed to print ticket:', error);
      throw error;
    }
  }

  // Generate thermal printer commands
  private generateThermalCommands(antrian: AntrianData): string {
    const currentDate = new Date().toLocaleDateString('id-ID');
    const currentTime = new Date().toLocaleTimeString('id-ID');
    
    let commands = '';
    
    // Initialize printer
    commands += ESC_POS.INIT;
    
    // Header
    commands += ESC_POS.ALIGN_CENTER;
    commands += ESC_POS.BOLD_ON;
    commands += ESC_POS.DOUBLE_HEIGHT;
    commands += 'LABORATORIUM KLINIK';
    commands += ESC_POS.FEED_LINE;
    commands += ESC_POS.NORMAL_SIZE;
    commands += ESC_POS.BOLD_OFF;
    commands += 'Jl. Contoh No. 123, Kota';
    commands += ESC_POS.FEED_LINE;
    commands += 'Telp: (021) 1234567';
    commands += ESC_POS.FEED_LINE;
    commands += ESC_POS.FEED_LINE;
    
    // Queue number
    commands += ESC_POS.BOLD_ON;
    commands += ESC_POS.DOUBLE_HEIGHT;
    commands += 'NOMOR ANTRIAN';
    commands += ESC_POS.FEED_LINE;
    commands += antrian.nomor_antrian;
    commands += ESC_POS.FEED_LINE;
    commands += ESC_POS.NORMAL_SIZE;
    commands += ESC_POS.BOLD_OFF;
    commands += ESC_POS.FEED_LINE;
    
    // Patient details
    commands += ESC_POS.ALIGN_LEFT;
    commands += `Nama: ${antrian.nama}`;
    commands += ESC_POS.FEED_LINE;
    commands += `NIK: ${antrian.nik}`;
    commands += ESC_POS.FEED_LINE;
    commands += `Pemeriksaan: ${antrian.jenis_pemeriksaan?.nama || '-'}`;
    commands += ESC_POS.FEED_LINE;
    commands += `Tanggal: ${currentDate}`;
    commands += ESC_POS.FEED_LINE;
    commands += `Waktu: ${currentTime}`;
    commands += ESC_POS.FEED_LINE;
    commands += `Status: ${antrian.status.toUpperCase()}`;
    commands += ESC_POS.FEED_LINE;
    commands += ESC_POS.FEED_LINE;
    
    // Footer
    commands += ESC_POS.ALIGN_CENTER;
    commands += 'Harap simpan tiket ini';
    commands += ESC_POS.FEED_LINE;
    commands += `Estimasi: ${antrian.jenis_pemeriksaan?.estimasi_waktu || 30} menit`;
    commands += ESC_POS.FEED_LINE;
    commands += 'Terima kasih';
    commands += ESC_POS.FEED_LINE;
    commands += ESC_POS.FEED_LINE;
    commands += ESC_POS.FEED_LINE;
    
    // Cut paper
    commands += ESC_POS.CUT_PAPER;
    
    return commands;
  }

  // Print to thermal printer
  async printThermal(antrian: AntrianData, printerName?: string): Promise<void> {
    try {
      // Use API endpoint for thermal printing
      await apiService.print.printThermal(antrian.id, printerName);
    } catch (error) {
      console.error('Failed to print to thermal printer:', error);
      throw error;
    }
  }

  // Auto-print ticket (try thermal first, fallback to browser)
  async autoPrint(antrian: AntrianData, preferThermal: boolean = true): Promise<void> {
    try {
      if (preferThermal && this.thermalPrinters.length > 0) {
        await this.printThermal(antrian, this.thermalPrinters[0]);
      } else {
        await this.printTicket(antrian);
      }
    } catch (error) {
      console.warn('Auto-print failed, trying fallback method:', error);
      
      if (preferThermal) {
        // Fallback to browser print
        await this.printTicket(antrian);
      } else {
        // Fallback to thermal print
        await this.printThermal(antrian);
      }
    }
  }

  // Generate PDF ticket
  async generatePDF(antrian: AntrianData): Promise<string> {
    try {
      const response = await apiService.print.generateTicket(antrian.id);
      return response.data.data?.pdf_url || '';
    } catch (error) {
      console.error('Failed to generate PDF:', error);
      throw error;
    }
  }

  // Print multiple tickets
  async printBatch(antrianList: AntrianData[], config?: Partial<PrintConfig>): Promise<void> {
    for (const antrian of antrianList) {
      try {
        await this.printTicket(antrian, config);
        // Small delay between prints
        await new Promise(resolve => setTimeout(resolve, 1000));
      } catch (error) {
        console.error(`Failed to print ticket for ${antrian.nomor_antrian}:`, error);
      }
    }
  }

  // Test print functionality
  async testPrint(method: 'browser' | 'thermal' = 'browser'): Promise<void> {
    const testAntrian: AntrianData = {
      id: 0,
      nomor_antrian: 'TEST001',
      nik: '1234567890123456',
      nama: 'Test Patient',
      alamat: 'Test Address',
      no_hp: '081234567890',
      tanggal_lahir: '1990-01-01',
      jenis_pemeriksaan_id: 1,
      status: 'menunggu',
      waktu_daftar: new Date().toISOString(),
      jenis_pemeriksaan: {
        id: 1,
        kode: 'TEST',
        nama: 'Test Examination',
        estimasi_waktu: 30,
        harga: 100000,
      },
    };

    if (method === 'thermal') {
      await this.printThermal(testAntrian);
    } else {
      await this.printTicket(testAntrian);
    }
  }
}

// Singleton instance
const printService = new PrintService();

// React hook for print functionality
import { useState, useCallback, useEffect } from 'react';

export const usePrint = () => {
  const [config, setConfig] = useState<PrintConfig>(DEFAULT_PRINT_CONFIG);
  const [thermalPrinters, setThermalPrinters] = useState<string[]>([]);
  const [isSupported, setIsSupported] = useState(true);

  useEffect(() => {
    setThermalPrinters(printService.getThermalPrinters());
    setIsSupported('print' in window);
  }, []);

  const printTicket = useCallback(async (antrian: AntrianData, customConfig?: Partial<PrintConfig>) => {
    try {
      await printService.printTicket(antrian, customConfig);
    } catch (error) {
      console.error('Print failed:', error);
      throw error;
    }
  }, []);

  const printThermal = useCallback(async (antrian: AntrianData, printerName?: string) => {
    try {
      await printService.printThermal(antrian, printerName);
    } catch (error) {
      console.error('Thermal print failed:', error);
      throw error;
    }
  }, []);

  const autoPrint = useCallback(async (antrian: AntrianData, preferThermal: boolean = true) => {
    try {
      await printService.autoPrint(antrian, preferThermal);
    } catch (error) {
      console.error('Auto print failed:', error);
      throw error;
    }
  }, []);

  const updateConfig = useCallback((newConfig: Partial<PrintConfig>) => {
    printService.updateConfig(newConfig);
    setConfig(printService.getConfig());
  }, []);

  const testPrint = useCallback(async (method: 'browser' | 'thermal' = 'browser') => {
    try {
      await printService.testPrint(method);
    } catch (error) {
      console.error('Print test failed:', error);
      throw error;
    }
  }, []);

  return {
    config,
    thermalPrinters,
    isSupported,
    printTicket,
    printThermal,
    autoPrint,
    updateConfig,
    testPrint,
    generatePDF: printService.generatePDF.bind(printService),
    printBatch: printService.printBatch.bind(printService),
  };
};

export default printService;