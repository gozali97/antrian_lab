import { useState, useEffect } from 'react';
import { 
  FileText, 
  Save, 
  Upload, 
  Download, 
  Eye, 
  Search, 
  Filter, 
  Calendar, 
  User, 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  RefreshCw,
  Printer,
  Mail,
  Phone,
  Plus,
  Trash2,
  Edit3
} from 'lucide-react';
import PetugasLayout from '@/layouts/PetugasLayout';
import StatusBadge from '@/components/StatusBadge';
import { router } from '@inertiajs/react';

interface QueueItem {
  id: string;
  queue_number: string;
  patient_name: string;
  patient_phone: string;
  patient_email?: string;
  lab_type: string;
  registration_time: string;
  completed_time?: string;
  status: 'menunggu' | 'dipanggil' | 'sedang_dilayani' | 'selesai' | 'dibatalkan';
  counter?: number;
  results?: LabResult[];
  notes?: string;
}

interface LabResult {
  id?: string;
  parameter: string;
  value: string;
  unit: string;
  reference_range: string;
  status: 'normal' | 'high' | 'low' | 'critical';
  notes?: string;
  [key: string]: any;
}

interface LabTemplate {
  id: string;
  name: string;
  parameters: {
    parameter: string;
    unit: string;
    reference_range: string;
    default_value?: string;
  }[];
}

interface InputHasilProps {
  queues?: QueueItem[];
  templates?: LabTemplate[];
  myCounter?: number;
  user?: {
    id: string;
    name: string;
    role: string;
  };
}

export default function InputHasil({ 
  queues, 
  templates,
  myCounter,
  user 
}: InputHasilProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('sedang_dilayani');
  const [selectedQueue, setSelectedQueue] = useState<QueueItem | null>(null);
  const [results, setResults] = useState<LabResult[]>([]);
  const [notes, setNotes] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<string>('');

  // Mock data untuk demo
  const mockTemplates: LabTemplate[] = [
    {
      id: '1',
      name: 'Darah Lengkap',
      parameters: [
        { parameter: 'Hemoglobin', unit: 'g/dL', reference_range: '12.0-15.5' },
        { parameter: 'Hematokrit', unit: '%', reference_range: '36-46' },
        { parameter: 'Eritrosit', unit: 'juta/μL', reference_range: '4.0-5.5' },
        { parameter: 'Leukosit', unit: 'ribu/μL', reference_range: '4.0-10.0' },
        { parameter: 'Trombosit', unit: 'ribu/μL', reference_range: '150-450' }
      ]
    },
    {
      id: '2',
      name: 'Urine Lengkap',
      parameters: [
        { parameter: 'Warna', unit: '', reference_range: 'Kuning jernih' },
        { parameter: 'Kejernihan', unit: '', reference_range: 'Jernih' },
        { parameter: 'Berat Jenis', unit: '', reference_range: '1.003-1.030' },
        { parameter: 'pH', unit: '', reference_range: '5.0-8.0' },
        { parameter: 'Protein', unit: '', reference_range: 'Negatif' },
        { parameter: 'Glukosa', unit: '', reference_range: 'Negatif' }
      ]
    },
    {
      id: '3',
      name: 'Kimia Darah',
      parameters: [
        { parameter: 'Glukosa Puasa', unit: 'mg/dL', reference_range: '70-100' },
        { parameter: 'Kolesterol Total', unit: 'mg/dL', reference_range: '<200' },
        { parameter: 'Trigliserida', unit: 'mg/dL', reference_range: '<150' },
        { parameter: 'HDL', unit: 'mg/dL', reference_range: '>40' },
        { parameter: 'LDL', unit: 'mg/dL', reference_range: '<100' }
      ]
    }
  ];

  const mockQueues: QueueItem[] = [
    {
      id: '1',
      queue_number: 'A003',
      patient_name: 'Budi Santoso',
      patient_phone: '081234567892',
      patient_email: 'budi@email.com',
      lab_type: 'Kimia Darah',
      registration_time: '2024-01-15 09:00:00',
      completed_time: '2024-01-15 09:45:00',
      status: 'sedang_dilayani',
      counter: 1
    },
    {
      id: '2',
      queue_number: 'A005',
      patient_name: 'Eko Prasetyo',
      patient_phone: '081234567894',
      lab_type: 'Darah Lengkap',
      registration_time: '2024-01-15 09:30:00',
      status: 'sedang_dilayani',
      counter: 1
    },
    {
      id: '3',
      queue_number: 'A001',
      patient_name: 'Ahmad Wijaya',
      patient_phone: '081234567890',
      lab_type: 'Darah Lengkap',
      registration_time: '2024-01-15 08:30:00',
      completed_time: '2024-01-15 09:15:00',
      status: 'selesai',
      counter: 1,
      results: [
        { parameter: 'Hemoglobin', value: '13.5', unit: 'g/dL', reference_range: '12.0-15.5', status: 'normal' },
        { parameter: 'Hematokrit', value: '40', unit: '%', reference_range: '36-46', status: 'normal' },
        { parameter: 'Leukosit', value: '12.5', unit: 'ribu/μL', reference_range: '4.0-10.0', status: 'high' }
      ]
    }
  ];

  const queueData = queues || mockQueues;
  const templateData = templates || mockTemplates;
  const counter = myCounter || 1;

  // Filter queues
  const filteredQueues = queueData.filter(queue => {
    const matchesSearch = queue.queue_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         queue.patient_name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || queue.status === statusFilter;
    const matchesCounter = queue.counter === counter || !queue.counter;
    
    return matchesSearch && matchesStatus && matchesCounter;
  });

  // Load template when selected
  useEffect(() => {
    if (selectedTemplate && selectedQueue) {
      const template = templateData.find(t => t.id === selectedTemplate);
      if (template) {
        const newResults = template.parameters.map(param => ({
          parameter: param.parameter,
          value: param.default_value || '',
          unit: param.unit,
          reference_range: param.reference_range,
          status: 'normal' as const
        }));
        setResults(newResults);
      }
    }
  }, [selectedTemplate, selectedQueue, templateData]);

  // Load existing results when queue is selected
  useEffect(() => {
    if (selectedQueue) {
      if (selectedQueue.results) {
        setResults(selectedQueue.results);
      } else {
        setResults([]);
      }
      setNotes(selectedQueue.notes || '');
      
      // Auto-select template based on lab type
      const template = templateData.find(t => t.name === selectedQueue.lab_type);
      if (template) {
        setSelectedTemplate(template.id);
      }
    }
  }, [selectedQueue, templateData]);

  const handleResultChange = (index: number, field: keyof LabResult, value: string) => {
    const newResults = [...results];
    newResults[index] = { ...newResults[index], [field]: value };
    
    // Auto-determine status based on value and reference range
    if (field === 'value' && newResults[index].reference_range) {
      newResults[index].status = determineStatus(value, newResults[index].reference_range);
    }
    
    setResults(newResults);
  };

  const determineStatus = (value: string, referenceRange: string): 'normal' | 'high' | 'low' | 'critical' => {
    if (!value || !referenceRange) return 'normal';
    
    const numValue = parseFloat(value);
    if (isNaN(numValue)) return 'normal';
    
    // Parse reference range (e.g., "12.0-15.5", "<200", ">40")
    if (referenceRange.includes('-')) {
      const [min, max] = referenceRange.split('-').map(v => parseFloat(v.trim()));
      if (numValue < min) return 'low';
      if (numValue > max) return 'high';
      return 'normal';
    } else if (referenceRange.startsWith('<')) {
      const max = parseFloat(referenceRange.substring(1));
      return numValue >= max ? 'high' : 'normal';
    } else if (referenceRange.startsWith('>')) {
      const min = parseFloat(referenceRange.substring(1));
      return numValue <= min ? 'low' : 'normal';
    }
    
    return 'normal';
  };

  const addResult = () => {
    setResults([...results, {
      parameter: '',
      value: '',
      unit: '',
      reference_range: '',
      status: 'normal'
    }]);
  };

  const removeResult = (index: number) => {
    setResults(results.filter((_, i) => i !== index));
  };

  const handleSaveResults = async () => {
    if (!selectedQueue) return;
    
    setIsSaving(true);
    
    try {
      await router.patch(`/petugas/queue/${selectedQueue.id}/results`, {
        results: results,
        notes: notes,
        status: 'selesai'
      });
      
      // Reset form
      setSelectedQueue(null);
      setResults([]);
      setNotes('');
      setSelectedTemplate('');
      
    } catch (error) {
      console.error('Failed to save results:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handlePrintResults = async () => {
    if (!selectedQueue) return;
    
    try {
      window.open(`/petugas/queue/${selectedQueue.id}/print-results`, '_blank');
    } catch (error) {
      console.error('Failed to print results:', error);
    }
  };

  const handleEmailResults = async () => {
    if (!selectedQueue) return;
    
    try {
      await router.post(`/petugas/queue/${selectedQueue.id}/email-results`);
    } catch (error) {
      console.error('Failed to email results:', error);
    }
  };

  const getStatusColor = (status: string) => {
    const colors = {
      normal: 'text-green-600',
      high: 'text-red-600',
      low: 'text-blue-600',
      critical: 'text-red-800 font-bold'
    };
    return colors[status as keyof typeof colors] || 'text-gray-600';
  };

  const getStatusBadgeColor = (status: string) => {
    const colors = {
      normal: 'bg-green-100 text-green-800',
      high: 'bg-red-100 text-red-800',
      low: 'bg-blue-100 text-blue-800',
      critical: 'bg-red-200 text-red-900'
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  return (
    <PetugasLayout 
      title="Input Hasil Laboratorium" 
      description="Input dan kelola hasil pemeriksaan laboratorium"
    >
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Input Hasil Laboratorium
            </h1>
            <p className="text-gray-600 mt-1">
              Counter {counter} - Input dan kelola hasil pemeriksaan
            </p>
          </div>
          
          <div className="flex items-center space-x-3 mt-4 lg:mt-0">
            <button
              onClick={() => router.reload()}
              className="inline-flex items-center px-3 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Queue List */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">
                  Daftar Antrian
                </h3>
              </div>
              
              <div className="p-4">
                {/* Search and Filter */}
                <div className="space-y-3 mb-4">
                  <div className="relative">
                    <Search className="h-4 w-4 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Cari antrian..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-9 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                    />
                  </div>
                  
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                  >
                    <option value="sedang_dilayani">Sedang Dilayani</option>
                    <option value="selesai">Selesai</option>
                    <option value="all">Semua Status</option>
                  </select>
                </div>
                
                {/* Queue Items */}
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {filteredQueues.map((queue) => (
                    <div
                      key={queue.id}
                      onClick={() => setSelectedQueue(queue)}
                      className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                        selectedQueue?.id === queue.id
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="font-medium text-gray-900">
                          {queue.queue_number}
                        </div>
                        <StatusBadge status={queue.status} size="sm" />
                      </div>
                      <div className="text-sm text-gray-600">
                        <div>{queue.patient_name}</div>
                        <div>{queue.lab_type}</div>
                        <div className="flex items-center mt-1">
                          <Clock className="h-3 w-3 mr-1" />
                          {new Date(queue.registration_time).toLocaleTimeString('id-ID')}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                
                {filteredQueues.length === 0 && (
                  <div className="text-center py-8">
                    <AlertCircle className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-500 text-sm">Tidak ada antrian</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Results Input */}
          <div className="lg:col-span-2">
            {selectedQueue ? (
              <div className="bg-white rounded-lg shadow">
                <div className="px-6 py-4 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        Input Hasil - {selectedQueue.queue_number}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {selectedQueue.patient_name} - {selectedQueue.lab_type}
                      </p>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      {selectedQueue.status === 'selesai' && (
                        <>
                          <button
                            onClick={handlePrintResults}
                            className="inline-flex items-center px-3 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm"
                          >
                            <Printer className="h-4 w-4 mr-2" />
                            Print
                          </button>
                          
                          {selectedQueue.patient_email && (
                            <button
                              onClick={handleEmailResults}
                              className="inline-flex items-center px-3 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm"
                            >
                              <Mail className="h-4 w-4 mr-2" />
                              Email
                            </button>
                          )}
                        </>
                      )}
                      
                      <button
                        onClick={() => setShowPreview(!showPreview)}
                        className="inline-flex items-center px-3 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm"
                      >
                        <Eye className="h-4 w-4 mr-2" />
                        Preview
                      </button>
                    </div>
                  </div>
                </div>
                
                <div className="p-6">
                  {/* Template Selection */}
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Template Pemeriksaan
                    </label>
                    <select
                      value={selectedTemplate}
                      onChange={(e) => setSelectedTemplate(e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">Pilih Template</option>
                      {templateData.map((template) => (
                        <option key={template.id} value={template.id}>
                          {template.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  {/* Results Table */}
                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="text-md font-medium text-gray-900">
                        Hasil Pemeriksaan
                      </h4>
                      <button
                        onClick={addResult}
                        className="inline-flex items-center px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        Tambah Parameter
                      </button>
                    </div>
                    
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Parameter
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Nilai
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Satuan
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Nilai Normal
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Status
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Aksi
                            </th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {results.map((result, index) => (
                            <tr key={index}>
                              <td className="px-4 py-3">
                                <input
                                  type="text"
                                  value={result.parameter}
                                  onChange={(e) => handleResultChange(index, 'parameter', e.target.value)}
                                  className="w-full border border-gray-300 rounded px-2 py-1 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                  placeholder="Parameter"
                                />
                              </td>
                              <td className="px-4 py-3">
                                <input
                                  type="text"
                                  value={result.value}
                                  onChange={(e) => handleResultChange(index, 'value', e.target.value)}
                                  className="w-full border border-gray-300 rounded px-2 py-1 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                  placeholder="Nilai"
                                />
                              </td>
                              <td className="px-4 py-3">
                                <input
                                  type="text"
                                  value={result.unit}
                                  onChange={(e) => handleResultChange(index, 'unit', e.target.value)}
                                  className="w-full border border-gray-300 rounded px-2 py-1 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                  placeholder="Satuan"
                                />
                              </td>
                              <td className="px-4 py-3">
                                <input
                                  type="text"
                                  value={result.reference_range}
                                  onChange={(e) => handleResultChange(index, 'reference_range', e.target.value)}
                                  className="w-full border border-gray-300 rounded px-2 py-1 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                  placeholder="Nilai Normal"
                                />
                              </td>
                              <td className="px-4 py-3">
                                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                                  getStatusBadgeColor(result.status)
                                }`}>
                                  {result.status.toUpperCase()}
                                </span>
                              </td>
                              <td className="px-4 py-3">
                                <button
                                  onClick={() => removeResult(index)}
                                  className="text-red-600 hover:text-red-800 transition-colors"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      
                      {results.length === 0 && (
                        <div className="text-center py-8">
                          <FileText className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                          <p className="text-gray-500 text-sm">Belum ada hasil pemeriksaan</p>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {/* Notes */}
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Catatan Tambahan
                    </label>
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      rows={3}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Catatan atau keterangan tambahan..."
                    />
                  </div>
                  
                  {/* Actions */}
                  <div className="flex justify-end space-x-3">
                    <button
                      onClick={() => setSelectedQueue(null)}
                      className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      Batal
                    </button>
                    
                    <button
                      onClick={handleSaveResults}
                      disabled={isSaving || results.length === 0}
                      className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors"
                    >
                      {isSaving ? (
                        <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      ) : (
                        <Save className="h-4 w-4 mr-2" />
                      )}
                      {selectedQueue.status === 'selesai' ? 'Update Hasil' : 'Simpan & Selesai'}
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow">
                <div className="p-12 text-center">
                  <FileText className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Pilih Antrian
                  </h3>
                  <p className="text-gray-600">
                    Pilih antrian dari daftar di sebelah kiri untuk mulai input hasil pemeriksaan
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Preview Modal */}
        {showPreview && selectedQueue && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
              <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">
                  Preview Hasil Laboratorium
                </h3>
                <button
                  onClick={() => setShowPreview(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ×
                </button>
              </div>
              
              <div className="p-6">
                {/* Header */}
                <div className="text-center mb-6">
                  <h2 className="text-xl font-bold text-gray-900">HASIL LABORATORIUM</h2>
                  <p className="text-gray-600">Laboratorium Klinik ABC</p>
                </div>
                
                {/* Patient Info */}
                <div className="grid grid-cols-2 gap-4 mb-6 p-4 bg-gray-50 rounded-lg">
                  <div>
                    <p><strong>Nomor Antrian:</strong> {selectedQueue.queue_number}</p>
                    <p><strong>Nama Pasien:</strong> {selectedQueue.patient_name}</p>
                    <p><strong>Telepon:</strong> {selectedQueue.patient_phone}</p>
                  </div>
                  <div>
                    <p><strong>Jenis Pemeriksaan:</strong> {selectedQueue.lab_type}</p>
                    <p><strong>Tanggal Pemeriksaan:</strong> {new Date().toLocaleDateString('id-ID')}</p>
                    <p><strong>Petugas:</strong> {user?.name || 'Petugas Lab'}</p>
                  </div>
                </div>
                
                {/* Results */}
                <div className="mb-6">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">Hasil Pemeriksaan</h4>
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Parameter</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Hasil</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Satuan</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Nilai Normal</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Keterangan</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {results.map((result, index) => (
                        <tr key={index}>
                          <td className="px-4 py-3 text-sm text-gray-900">{result.parameter}</td>
                          <td className={`px-4 py-3 text-sm font-medium ${getStatusColor(result.status)}`}>
                            {result.value}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-900">{result.unit}</td>
                          <td className="px-4 py-3 text-sm text-gray-900">{result.reference_range}</td>
                          <td className="px-4 py-3 text-sm">
                            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                              getStatusBadgeColor(result.status)
                            }`}>
                              {result.status.toUpperCase()}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                
                {/* Notes */}
                {notes && (
                  <div className="mb-6">
                    <h4 className="text-lg font-semibold text-gray-900 mb-2">Catatan</h4>
                    <p className="text-gray-700">{notes}</p>
                  </div>
                )}
                
                {/* Footer */}
                <div className="text-center text-sm text-gray-500 mt-8">
                  <p>Hasil ini telah diperiksa dan divalidasi oleh petugas laboratorium</p>
                  <p>Tanggal cetak: {new Date().toLocaleString('id-ID')}</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </PetugasLayout>
  );
}