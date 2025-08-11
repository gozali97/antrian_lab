import { useState } from 'react';
import { 
  Settings as SettingsIcon, 
  Save, 
  RefreshCw, 
  Bell, 
  Clock, 
  Users, 
  Database, 
  Shield, 
  Mail, 
  Smartphone, 
  Monitor, 
  Volume2, 
  Palette, 
  Globe,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import AdminLayout from '@/layouts/AdminLayout';
import { router } from '@inertiajs/react';

interface SystemSettings {
  siteName: string;
  siteDescription: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  operatingHours: {
    start: string;
    end: string;
    days: string[];
  };
  timezone: string;
  language: string;
  [key: string]: any;
}

interface QueueSettings {
  maxQueuePerDay: number;
  estimatedTimePerQueue: number;
  autoCallInterval: number;
  enableSoundNotification: boolean;
  enableEmailNotification: boolean;
  enableSmsNotification: boolean;
  queueNumberPrefix: string;
  resetQueueDaily: boolean;
  [key: string]: any;
}

interface NotificationSettings {
  emailHost: string;
  emailPort: number;
  emailUsername: string;
  emailPassword: string;
  emailFromName: string;
  emailFromAddress: string;
  smsProvider: string;
  smsApiKey: string;
  smsApiSecret: string;
  [key: string]: any;
}

interface SecuritySettings {
  sessionTimeout: number;
  maxLoginAttempts: number;
  passwordMinLength: number;
  requirePasswordChange: boolean;
  enableTwoFactor: boolean;
  allowedIpAddresses: string[];
  [key: string]: any;
}

interface SettingsPageProps {
  systemSettings?: SystemSettings;
  queueSettings?: QueueSettings;
  notificationSettings?: NotificationSettings;
  securitySettings?: SecuritySettings;
  success?: string;
  errors?: Record<string, string>;
}

export default function Settings({ 
  systemSettings, 
  queueSettings, 
  notificationSettings, 
  securitySettings,
  success,
  errors 
}: SettingsPageProps) {
  const [activeTab, setActiveTab] = useState('system');
  const [isLoading, setIsLoading] = useState(false);
  const [showTestEmail, setShowTestEmail] = useState(false);
  const [showTestSms, setShowTestSms] = useState(false);

  // Mock data untuk demo
  const mockSystemSettings: SystemSettings = {
    siteName: 'Laboratorium Klinik ABC',
    siteDescription: 'Sistem Antrian Laboratorium Modern',
    contactEmail: 'info@labklinik.com',
    contactPhone: '(021) 123-4567',
    address: 'Jl. Kesehatan No. 123, Jakarta Pusat',
    operatingHours: {
      start: '07:00',
      end: '17:00',
      days: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
    },
    timezone: 'Asia/Jakarta',
    language: 'id'
  };

  const mockQueueSettings: QueueSettings = {
    maxQueuePerDay: 200,
    estimatedTimePerQueue: 10,
    autoCallInterval: 30,
    enableSoundNotification: true,
    enableEmailNotification: true,
    enableSmsNotification: false,
    queueNumberPrefix: 'A',
    resetQueueDaily: true
  };

  const mockNotificationSettings: NotificationSettings = {
    emailHost: 'smtp.gmail.com',
    emailPort: 587,
    emailUsername: 'noreply@labklinik.com',
    emailPassword: '',
    emailFromName: 'Laboratorium Klinik ABC',
    emailFromAddress: 'noreply@labklinik.com',
    smsProvider: 'twilio',
    smsApiKey: '',
    smsApiSecret: ''
  };

  const mockSecuritySettings: SecuritySettings = {
    sessionTimeout: 120,
    maxLoginAttempts: 5,
    passwordMinLength: 8,
    requirePasswordChange: false,
    enableTwoFactor: false,
    allowedIpAddresses: []
  };

  const [formData, setFormData] = useState({
    system: systemSettings || mockSystemSettings,
    queue: queueSettings || mockQueueSettings,
    notification: notificationSettings || mockNotificationSettings,
    security: securitySettings || mockSecuritySettings
  });

  const handleInputChange = (section: string, field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [section]: {
        ...prev[section as keyof typeof prev],
        [field]: value
      }
    }));
  };

  const handleNestedInputChange = (section: string, parentField: string, field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [section]: {
        ...prev[section as keyof typeof prev],
        [parentField]: {
          ...(prev[section as keyof typeof prev] as any)[parentField],
          [field]: value
        }
      }
    }));
  };

  const handleArrayInputChange = (section: string, parentField: string, field: string, values: string[]) => {
    setFormData(prev => ({
      ...prev,
      [section]: {
        ...prev[section as keyof typeof prev],
        [parentField]: {
          ...(prev[section as keyof typeof prev] as any)[parentField],
          [field]: values
        }
      }
    }));
  };

  const handleSubmit = async (section: string) => {
    setIsLoading(true);
    
    try {
      await router.patch(`/admin/settings/${section}`, formData[section as keyof typeof formData], {
        onSuccess: () => {
          // Handle success
        },
        onError: (errors) => {
          // Handle errors
          console.error('Settings update failed:', errors);
        }
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleTestEmail = async () => {
    setShowTestEmail(true);
    try {
      await router.post('/admin/settings/test-email', formData.notification);
    } finally {
      setShowTestEmail(false);
    }
  };

  const handleTestSms = async () => {
    setShowTestSms(true);
    try {
      await router.post('/admin/settings/test-sms', formData.notification);
    } finally {
      setShowTestSms(false);
    }
  };

  const tabs = [
    { id: 'system', label: 'Sistem', icon: SettingsIcon },
    { id: 'queue', label: 'Antrian', icon: Clock },
    { id: 'notification', label: 'Notifikasi', icon: Bell },
    { id: 'security', label: 'Keamanan', icon: Shield }
  ];

  const dayOptions = [
    { value: 'monday', label: 'Senin' },
    { value: 'tuesday', label: 'Selasa' },
    { value: 'wednesday', label: 'Rabu' },
    { value: 'thursday', label: 'Kamis' },
    { value: 'friday', label: 'Jumat' },
    { value: 'saturday', label: 'Sabtu' },
    { value: 'sunday', label: 'Minggu' }
  ];

  return (
    <AdminLayout 
      title="Pengaturan Sistem" 
      description="Konfigurasi dan pengaturan sistem antrian laboratorium"
      breadcrumbs={[
        { title: 'Dashboard', href: '/admin' },
        { title: 'Pengaturan', href: '/admin/settings' }
      ]}
    >
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Pengaturan Sistem
            </h1>
            <p className="text-gray-600 mt-1">
              Konfigurasi dan pengaturan sistem antrian laboratorium
            </p>
          </div>
        </div>

        {/* Success Message */}
        {success && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center">
              <CheckCircle className="h-5 w-5 text-green-600 mr-2" />
              <p className="text-green-800">{success}</p>
            </div>
          </div>
        )}

        {/* Error Messages */}
        {errors && Object.keys(errors).length > 0 && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-start">
              <AlertCircle className="h-5 w-5 text-red-600 mr-2 mt-0.5" />
              <div>
                <p className="text-red-800 font-medium mb-2">Terjadi kesalahan:</p>
                <ul className="text-red-700 text-sm space-y-1">
                  {Object.entries(errors).map(([field, message]) => (
                    <li key={field}>• {message}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar Tabs */}
          <div className="lg:col-span-1">
            <nav className="space-y-1">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                      activeTab === tab.id
                        ? 'bg-blue-100 text-blue-700 border border-blue-200'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                  >
                    <Icon className="h-4 w-4 mr-3" />
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Content */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-lg shadow">
              {/* System Settings */}
              {activeTab === 'system' && (
                <div className="p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-6">
                    Pengaturan Sistem
                  </h3>
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Nama Situs
                        </label>
                        <input
                          type="text"
                          value={formData.system.siteName}
                          onChange={(e) => handleInputChange('system', 'siteName', e.target.value)}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Email Kontak
                        </label>
                        <input
                          type="email"
                          value={formData.system.contactEmail}
                          onChange={(e) => handleInputChange('system', 'contactEmail', e.target.value)}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Deskripsi Situs
                      </label>
                      <textarea
                        value={formData.system.siteDescription}
                        onChange={(e) => handleInputChange('system', 'siteDescription', e.target.value)}
                        rows={3}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Telepon Kontak
                        </label>
                        <input
                          type="tel"
                          value={formData.system.contactPhone}
                          onChange={(e) => handleInputChange('system', 'contactPhone', e.target.value)}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Zona Waktu
                        </label>
                        <select
                          value={formData.system.timezone}
                          onChange={(e) => handleInputChange('system', 'timezone', e.target.value)}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                          <option value="Asia/Jakarta">Asia/Jakarta (WIB)</option>
                          <option value="Asia/Makassar">Asia/Makassar (WITA)</option>
                          <option value="Asia/Jayapura">Asia/Jayapura (WIT)</option>
                        </select>
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Alamat
                      </label>
                      <textarea
                        value={formData.system.address}
                        onChange={(e) => handleInputChange('system', 'address', e.target.value)}
                        rows={2}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-4">
                        Jam Operasional
                      </label>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                          <label className="block text-xs text-gray-600 mb-1">Jam Buka</label>
                          <input
                            type="time"
                            value={formData.system.operatingHours.start}
                            onChange={(e) => handleNestedInputChange('system', 'operatingHours', 'start', e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-gray-600 mb-1">Jam Tutup</label>
                          <input
                            type="time"
                            value={formData.system.operatingHours.end}
                            onChange={(e) => handleNestedInputChange('system', 'operatingHours', 'end', e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs text-gray-600 mb-2">Hari Operasional</label>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                          {dayOptions.map((day) => (
                            <label key={day.value} className="flex items-center">
                              <input
                                type="checkbox"
                                checked={formData.system.operatingHours.days.includes(day.value)}
                                onChange={(e) => {
                                  const currentDays = formData.system.operatingHours.days;
                                  const newDays = e.target.checked
                                    ? [...currentDays, day.value]
                                    : currentDays.filter(d => d !== day.value);
                                  handleArrayInputChange('system', 'operatingHours', 'days', newDays);
                                }}
                                className="rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50 mr-2"
                              />
                              <span className="text-sm text-gray-700">{day.label}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex justify-end mt-6">
                    <button
                      onClick={() => handleSubmit('system')}
                      disabled={isLoading}
                      className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
                    >
                      {isLoading ? (
                        <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      ) : (
                        <Save className="h-4 w-4 mr-2" />
                      )}
                      Simpan Pengaturan
                    </button>
                  </div>
                </div>
              )}

              {/* Queue Settings */}
              {activeTab === 'queue' && (
                <div className="p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-6">
                    Pengaturan Antrian
                  </h3>
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Maksimal Antrian per Hari
                        </label>
                        <input
                          type="number"
                          value={formData.queue.maxQueuePerDay}
                          onChange={(e) => handleInputChange('queue', 'maxQueuePerDay', parseInt(e.target.value))}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Estimasi Waktu per Antrian (menit)
                        </label>
                        <input
                          type="number"
                          value={formData.queue.estimatedTimePerQueue}
                          onChange={(e) => handleInputChange('queue', 'estimatedTimePerQueue', parseInt(e.target.value))}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Interval Auto Call (detik)
                        </label>
                        <input
                          type="number"
                          value={formData.queue.autoCallInterval}
                          onChange={(e) => handleInputChange('queue', 'autoCallInterval', parseInt(e.target.value))}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Prefix Nomor Antrian
                        </label>
                        <input
                          type="text"
                          value={formData.queue.queueNumberPrefix}
                          onChange={(e) => handleInputChange('queue', 'queueNumberPrefix', e.target.value)}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          maxLength={3}
                        />
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      <h4 className="text-md font-medium text-gray-900">Notifikasi</h4>
                      
                      <div className="space-y-3">
                        <label className="flex items-center">
                          <input
                            type="checkbox"
                            checked={formData.queue.enableSoundNotification}
                            onChange={(e) => handleInputChange('queue', 'enableSoundNotification', e.target.checked)}
                            className="rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
                          />
                          <Volume2 className="h-4 w-4 mx-2 text-gray-600" />
                          <span className="text-sm text-gray-700">Aktifkan Notifikasi Suara</span>
                        </label>
                        
                        <label className="flex items-center">
                          <input
                            type="checkbox"
                            checked={formData.queue.enableEmailNotification}
                            onChange={(e) => handleInputChange('queue', 'enableEmailNotification', e.target.checked)}
                            className="rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
                          />
                          <Mail className="h-4 w-4 mx-2 text-gray-600" />
                          <span className="text-sm text-gray-700">Aktifkan Notifikasi Email</span>
                        </label>
                        
                        <label className="flex items-center">
                          <input
                            type="checkbox"
                            checked={formData.queue.enableSmsNotification}
                            onChange={(e) => handleInputChange('queue', 'enableSmsNotification', e.target.checked)}
                            className="rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
                          />
                          <Smartphone className="h-4 w-4 mx-2 text-gray-600" />
                          <span className="text-sm text-gray-700">Aktifkan Notifikasi SMS</span>
                        </label>
                        
                        <label className="flex items-center">
                          <input
                            type="checkbox"
                            checked={formData.queue.resetQueueDaily}
                            onChange={(e) => handleInputChange('queue', 'resetQueueDaily', e.target.checked)}
                            className="rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
                          />
                          <RefreshCw className="h-4 w-4 mx-2 text-gray-600" />
                          <span className="text-sm text-gray-700">Reset Nomor Antrian Harian</span>
                        </label>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex justify-end mt-6">
                    <button
                      onClick={() => handleSubmit('queue')}
                      disabled={isLoading}
                      className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
                    >
                      {isLoading ? (
                        <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      ) : (
                        <Save className="h-4 w-4 mr-2" />
                      )}
                      Simpan Pengaturan
                    </button>
                  </div>
                </div>
              )}

              {/* Notification Settings */}
              {activeTab === 'notification' && (
                <div className="p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-6">
                    Pengaturan Notifikasi
                  </h3>
                  <div className="space-y-8">
                    {/* Email Settings */}
                    <div>
                      <h4 className="text-md font-medium text-gray-900 mb-4 flex items-center">
                        <Mail className="h-5 w-5 mr-2" />
                        Pengaturan Email
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            SMTP Host
                          </label>
                          <input
                            type="text"
                            value={formData.notification.emailHost}
                            onChange={(e) => handleInputChange('notification', 'emailHost', e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          />
                        </div>
                        
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            SMTP Port
                          </label>
                          <input
                            type="number"
                            value={formData.notification.emailPort}
                            onChange={(e) => handleInputChange('notification', 'emailPort', parseInt(e.target.value))}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          />
                        </div>
                        
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Username
                          </label>
                          <input
                            type="text"
                            value={formData.notification.emailUsername}
                            onChange={(e) => handleInputChange('notification', 'emailUsername', e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          />
                        </div>
                        
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Password
                          </label>
                          <input
                            type="password"
                            value={formData.notification.emailPassword}
                            onChange={(e) => handleInputChange('notification', 'emailPassword', e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          />
                        </div>
                        
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            From Name
                          </label>
                          <input
                            type="text"
                            value={formData.notification.emailFromName}
                            onChange={(e) => handleInputChange('notification', 'emailFromName', e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          />
                        </div>
                        
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            From Address
                          </label>
                          <input
                            type="email"
                            value={formData.notification.emailFromAddress}
                            onChange={(e) => handleInputChange('notification', 'emailFromAddress', e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          />
                        </div>
                      </div>
                      
                      <div className="mt-4">
                        <button
                          onClick={handleTestEmail}
                          disabled={showTestEmail}
                          className="inline-flex items-center px-3 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 transition-colors text-sm"
                        >
                          {showTestEmail ? (
                            <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                          ) : (
                            <Mail className="h-4 w-4 mr-2" />
                          )}
                          Test Email
                        </button>
                      </div>
                    </div>
                    
                    {/* SMS Settings */}
                    <div>
                      <h4 className="text-md font-medium text-gray-900 mb-4 flex items-center">
                        <Smartphone className="h-5 w-5 mr-2" />
                        Pengaturan SMS
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            SMS Provider
                          </label>
                          <select
                            value={formData.notification.smsProvider}
                            onChange={(e) => handleInputChange('notification', 'smsProvider', e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          >
                            <option value="twilio">Twilio</option>
                            <option value="nexmo">Nexmo</option>
                            <option value="local">Local Provider</option>
                          </select>
                        </div>
                        
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            API Key
                          </label>
                          <input
                            type="text"
                            value={formData.notification.smsApiKey}
                            onChange={(e) => handleInputChange('notification', 'smsApiKey', e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          />
                        </div>
                        
                        <div className="md:col-span-2">
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            API Secret
                          </label>
                          <input
                            type="password"
                            value={formData.notification.smsApiSecret}
                            onChange={(e) => handleInputChange('notification', 'smsApiSecret', e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          />
                        </div>
                      </div>
                      
                      <div className="mt-4">
                        <button
                          onClick={handleTestSms}
                          disabled={showTestSms}
                          className="inline-flex items-center px-3 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 transition-colors text-sm"
                        >
                          {showTestSms ? (
                            <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                          ) : (
                            <Smartphone className="h-4 w-4 mr-2" />
                          )}
                          Test SMS
                        </button>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex justify-end mt-6">
                    <button
                      onClick={() => handleSubmit('notification')}
                      disabled={isLoading}
                      className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
                    >
                      {isLoading ? (
                        <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      ) : (
                        <Save className="h-4 w-4 mr-2" />
                      )}
                      Simpan Pengaturan
                    </button>
                  </div>
                </div>
              )}

              {/* Security Settings */}
              {activeTab === 'security' && (
                <div className="p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-6">
                    Pengaturan Keamanan
                  </h3>
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Session Timeout (menit)
                        </label>
                        <input
                          type="number"
                          value={formData.security.sessionTimeout}
                          onChange={(e) => handleInputChange('security', 'sessionTimeout', parseInt(e.target.value))}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Maksimal Percobaan Login
                        </label>
                        <input
                          type="number"
                          value={formData.security.maxLoginAttempts}
                          onChange={(e) => handleInputChange('security', 'maxLoginAttempts', parseInt(e.target.value))}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Panjang Minimal Password
                        </label>
                        <input
                          type="number"
                          value={formData.security.passwordMinLength}
                          onChange={(e) => handleInputChange('security', 'passwordMinLength', parseInt(e.target.value))}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={formData.security.requirePasswordChange}
                          onChange={(e) => handleInputChange('security', 'requirePasswordChange', e.target.checked)}
                          className="rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
                        />
                        <Shield className="h-4 w-4 mx-2 text-gray-600" />
                        <span className="text-sm text-gray-700">Wajib Ganti Password Berkala</span>
                      </label>
                      
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={formData.security.enableTwoFactor}
                          onChange={(e) => handleInputChange('security', 'enableTwoFactor', e.target.checked)}
                          className="rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
                        />
                        <Shield className="h-4 w-4 mx-2 text-gray-600" />
                        <span className="text-sm text-gray-700">Aktifkan Two-Factor Authentication</span>
                      </label>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        IP Address yang Diizinkan (opsional)
                      </label>
                      <textarea
                        value={formData.security.allowedIpAddresses.join('\n')}
                        onChange={(e) => handleInputChange('security', 'allowedIpAddresses', e.target.value.split('\n').filter(ip => ip.trim()))}
                        rows={4}
                        placeholder="Masukkan IP address satu per baris\nContoh:\n192.168.1.1\n10.0.0.0/8"
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        Kosongkan untuk mengizinkan semua IP address
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex justify-end mt-6">
                    <button
                      onClick={() => handleSubmit('security')}
                      disabled={isLoading}
                      className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
                    >
                      {isLoading ? (
                        <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      ) : (
                        <Save className="h-4 w-4 mr-2" />
                      )}
                      Simpan Pengaturan
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}