import { useState } from 'react';
import { Printer, Download, Check, AlertCircle } from 'lucide-react';

interface PrintButtonProps {
  data: {
    nomorAntrian: string;
    namaPasien: string;
    jenisLab: string;
    waktuDaftar: string;
    estimasiWaktu?: string;
    loket?: string;
  };
  onPrint?: () => void;
  onDownload?: () => void;
  autoPrint?: boolean;
  variant?: 'primary' | 'secondary' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  showDownload?: boolean;
}

export function PrintButton({
  data,
  onPrint,
  onDownload,
  autoPrint = false,
  variant = 'primary',
  size = 'md',
  showDownload = true
}: PrintButtonProps) {
  const [isPrinting, setIsPrinting] = useState(false);
  const [printStatus, setPrintStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const variantStyles = {
    primary: 'bg-blue-600 text-white hover:bg-blue-700',
    secondary: 'bg-gray-600 text-white hover:bg-gray-700',
    outline: 'border border-blue-600 text-blue-600 hover:bg-blue-50'
  };

  const sizeStyles = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base'
  };

  const handlePrint = async () => {
    setIsPrinting(true);
    setPrintStatus('idle');

    try {
      // Generate print content
      const printContent = generatePrintContent(data);
      
      // Create print window
      const printWindow = window.open('', '_blank');
      if (!printWindow) {
        throw new Error('Popup blocked. Please allow popups for this site.');
      }

      printWindow.document.write(printContent);
      printWindow.document.close();

      // Wait for content to load
      await new Promise(resolve => {
        printWindow.onload = resolve;
        setTimeout(resolve, 1000); // Fallback timeout
      });

      // Print
      printWindow.print();
      
      // Auto close after printing (with delay for print dialog)
      setTimeout(() => {
        printWindow.close();
      }, 1000);

      setPrintStatus('success');
      onPrint?.();

      // Reset status after 3 seconds
      setTimeout(() => {
        setPrintStatus('idle');
      }, 3000);

    } catch (error) {
      console.error('Print error:', error);
      setPrintStatus('error');
      
      // Reset status after 3 seconds
      setTimeout(() => {
        setPrintStatus('idle');
      }, 3000);
    } finally {
      setIsPrinting(false);
    }
  };

  const handleDownload = () => {
    const printContent = generatePrintContent(data, true);
    const blob = new Blob([printContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `tiket-antrian-${data.nomorAntrian}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    onDownload?.();
  };

  // Auto print on mount if enabled
  useState(() => {
    if (autoPrint) {
      setTimeout(handlePrint, 500);
    }
  });

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString('id-ID', {
      weekday: 'long',
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getButtonContent = () => {
    if (isPrinting) {
      return (
        <>
          <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
          <span>Mencetak...</span>
        </>
      );
    }

    if (printStatus === 'success') {
      return (
        <>
          <Check className="h-4 w-4" />
          <span>Berhasil!</span>
        </>
      );
    }

    if (printStatus === 'error') {
      return (
        <>
          <AlertCircle className="h-4 w-4" />
          <span>Gagal</span>
        </>
      );
    }

    return (
      <>
        <Printer className="h-4 w-4" />
        <span>Cetak Tiket</span>
      </>
    );
  };

  return (
    <div className="flex items-center space-x-2">
      <button
        onClick={handlePrint}
        disabled={isPrinting}
        className={`
          inline-flex items-center space-x-2 font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed
          ${variantStyles[variant]}
          ${sizeStyles[size]}
          ${printStatus === 'success' ? 'bg-green-600 hover:bg-green-700' : ''}
          ${printStatus === 'error' ? 'bg-red-600 hover:bg-red-700' : ''}
        `}
      >
        {getButtonContent()}
      </button>

      {showDownload && (
        <button
          onClick={handleDownload}
          className={`
            inline-flex items-center space-x-2 font-medium rounded-lg transition-colors
            border border-gray-300 text-gray-700 hover:bg-gray-50
            ${sizeStyles[size]}
          `}
        >
          <Download className="h-4 w-4" />
          <span>Download</span>
        </button>
      )}
    </div>
  );
}

// Helper function to generate print content
function generatePrintContent(data: any, forDownload = false): string {
  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString('id-ID', {
      weekday: 'long',
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Tiket Antrian - ${data.nomorAntrian}</title>
      <style>
        body {
          font-family: 'Courier New', monospace;
          margin: 0;
          padding: 20px;
          background: white;
          font-size: 12px;
          line-height: 1.4;
        }
        .ticket {
          width: 300px;
          margin: 0 auto;
          border: 2px dashed #333;
          padding: 20px;
          text-align: center;
        }
        .header {
          border-bottom: 1px solid #333;
          padding-bottom: 10px;
          margin-bottom: 15px;
        }
        .logo {
          font-size: 18px;
          font-weight: bold;
          margin-bottom: 5px;
        }
        .subtitle {
          font-size: 10px;
          color: #666;
        }
        .queue-number {
          font-size: 36px;
          font-weight: bold;
          margin: 20px 0;
          border: 2px solid #333;
          padding: 10px;
        }
        .info {
          text-align: left;
          margin: 15px 0;
        }
        .info-row {
          display: flex;
          justify-content: space-between;
          margin: 5px 0;
          padding: 2px 0;
        }
        .label {
          font-weight: bold;
        }
        .footer {
          border-top: 1px solid #333;
          padding-top: 10px;
          margin-top: 15px;
          font-size: 10px;
          color: #666;
        }
        .qr-placeholder {
          width: 80px;
          height: 80px;
          border: 1px solid #333;
          margin: 10px auto;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 8px;
        }
        @media print {
          body { margin: 0; padding: 10px; }
          .ticket { width: auto; max-width: 300px; }
        }
      </style>
    </head>
    <body>
      <div class="ticket">
        <div class="header">
          <div class="logo">LAB ANTRIAN</div>
          <div class="subtitle">Sistem Antrian Laboratorium</div>
        </div>
        
        <div class="queue-number">
          ${data.nomorAntrian}
        </div>
        
        <div class="info">
          <div class="info-row">
            <span class="label">Nama:</span>
            <span>${data.namaPasien}</span>
          </div>
          <div class="info-row">
            <span class="label">Jenis Lab:</span>
            <span>${data.jenisLab}</span>
          </div>
          <div class="info-row">
            <span class="label">Waktu Daftar:</span>
            <span>${formatDateTime(data.waktuDaftar)}</span>
          </div>
          ${data.estimasiWaktu ? `
          <div class="info-row">
            <span class="label">Estimasi:</span>
            <span>${data.estimasiWaktu}</span>
          </div>
          ` : ''}
          ${data.loket ? `
          <div class="info-row">
            <span class="label">Loket:</span>
            <span>${data.loket}</span>
          </div>
          ` : ''}
        </div>
        
        <div class="qr-placeholder">
          QR CODE
        </div>
        
        <div class="footer">
          <div>Simpan tiket ini sebagai bukti antrian</div>
          <div>Pantau status antrian di layar monitor</div>
          <div style="margin-top: 10px; font-size: 8px;">
            Dicetak: ${new Date().toLocaleString('id-ID')}
          </div>
        </div>
      </div>
      
      ${!forDownload ? `
      <script>
        window.onload = function() {
          setTimeout(function() {
            window.print();
          }, 500);
        };
      </script>
      ` : ''}
    </body>
    </html>
  `;
}