# Task List Implementasi - Sistem Antrian Lab

## Phase 1: Setup & Database Foundation (Estimasi: 3-4 hari)

### 1.1 Database Setup

* [ ] **Task 1.1.1**: Buat migration untuk tabel `jenis_pemeriksaan`

  * File: `database/migrations/xxxx_create_jenis_pemeriksaan_table.php`

  * Definisi kolom: id, kode, nama, deskripsi, estimasi\_waktu, harga, aktif

  * Seeder untuk data awal jenis pemeriksaan

* [ ] **Task 1.1.2**: Modifikasi tabel `users` untuk role dan data tambahan

  * File: `database/migrations/xxxx_add_fields_to_users_table.php`

  * Tambah kolom: role, no\_hp, alamat, nik, tanggal\_lahir, is\_active

  * Update User model dengan fillable dan casts

* [ ] **Task 1.1.3**: Buat migration untuk tabel `antrian`

  * File: `database/migrations/xxxx_create_antrian_table.php`

  * Relasi ke users dan jenis\_pemeriksaan

  * Index untuk optimasi query

* [ ] **Task 1.1.4**: Buat migration untuk tabel `pemanggilan`

  * File: `database/migrations/xxxx_create_pemanggilan_table.php`

  * Tracking history pemanggilan antrian

* [ ] **Task 1.1.5**: Buat migration untuk tabel `hasil_lab`

  * File: `database/migrations/xxxx_create_hasil_lab_table.php`

  * Penyimpanan hasil pemeriksaan

### 1.2 Model & Relationship Setup

* [ ] **Task 1.2.1**: Buat model `JenisPemeriksaan`

  * File: `app/Models/JenisPemeriksaan.php`

  * Relationship dengan Antrian

* [ ] **Task 1.2.2**: Buat model `Antrian`

  * File: `app/Models/Antrian.php`

  * Relationship dengan User, JenisPemeriksaan, Pemanggilan, HasilLab

  * Accessor untuk nomor antrian auto-generate

* [ ] **Task 1.2.3**: Buat model `Pemanggilan`

  * File: `app/Models/Pemanggilan.php`

  * Relationship dengan Antrian dan User

* [ ] **Task 1.2.4**: Buat model `HasilLab`

  * File: `app/Models/HasilLab.php`

  * Relationship dengan Antrian dan User

* [ ] **Task 1.2.5**: Update model `User`

  * Tambah relationship dengan Antrian, Pemanggilan, HasilLab

  * Enum untuk role (admin, petugas, pasien)

## Phase 2: Backend API Development (Estimasi: 5-6 hari)

### 2.1 Authentication & Authorization

* [ ] **Task 2.1.1**: Setup middleware untuk role-based access

  * File: `app/Http/Middleware/RoleMiddleware.php`

  * Implementasi check role admin, petugas, pasien

* [ ] **Task 2.1.2**: Modifikasi auth controller untuk multi-role login

  * File: `app/Http/Controllers/Auth/AuthenticatedSessionController.php`

  * Redirect berdasarkan role setelah login

### 2.2 Antrian Management API

* [ ] **Task 2.2.1**: Buat controller `AntrianController`

  * File: `app/Http/Controllers/AntrianController.php`

  * Methods: index, store, show, update, destroy

  * Validasi input dengan Form Request

* [ ] **Task 2.2.2**: Buat Form Request untuk validasi

  * File: `app/Http/Requests/StoreAntrianRequest.php`

  * Validasi NIK, nomor HP, jenis pemeriksaan

* [ ] **Task 2.2.3**: Implementasi service layer untuk business logic

  * File: `app/Services/AntrianService.php`

  * Generate nomor antrian otomatis

  * Kalkulasi estimasi waktu tunggu

* [ ] **Task 2.2.4**: Buat API routes untuk antrian

  * File: `routes/api.php`

  * CRUD endpoints dengan proper middleware

### 2.3 Real-time Features

* [ ] **Task 2.3.1**: Setup Laravel WebSockets

  * Install pusher/pusher-php-server

  * Konfigurasi broadcasting di `config/broadcasting.php`

* [ ] **Task 2.3.2**: Buat event untuk update antrian

  * File: `app/Events/AntrianUpdated.php`

  * Broadcast perubahan status antrian

* [ ] **Task 2.3.3**: Implementasi listener untuk auto-refresh

  * File: `app/Listeners/BroadcastAntrianUpdate.php`

  * Update real-time di dashboard

### 2.4 Voice & Print Integration

* [ ] **Task 2.4.1**: Setup Google Text-to-Speech integration

  * Install google/cloud-text-to-speech

  * Service untuk generate audio announcement

* [ ] **Task 2.4.2**: Buat controller untuk pemanggilan antrian

  * File: `app/Http/Controllers/PemanggilanController.php`

  * Generate voice announcement

  * Update status antrian

* [ ] **Task 2.4.3**: Implementasi print service

  * File: `app/Services/PrintService.php`

  * Generate PDF tiket antrian

  * Integration dengan thermal printer

## Phase 3: Frontend Development (Estimasi: 7-8 hari)

### 3.1 Layout & Components

* [ ] **Task 3.1.1**: Buat layout untuk public pages

  * File: `resources/js/layouts/PublicLayout.tsx`

  * Header, footer, navigation untuk halaman publik

* [ ] **Task 3.1.2**: Buat layout untuk admin panel

  * File: `resources/js/layouts/AdminLayout.tsx`

  * Sidebar navigation, breadcrumb, user menu

* [ ] **Task 3.1.3**: Buat layout untuk petugas panel

  * File: `resources/js/layouts/PetugasLayout.tsx`

  * Simplified interface untuk petugas

* [ ] **Task 3.1.4**: Buat komponen UI reusable

  * File: `resources/js/components/ui/`

  * QueueCard, StatusBadge, AntrianTable, PrintButton

### 3.2 Public Pages

* [ ] **Task 3.2.1**: Halaman beranda

  * File: `resources/js/pages/Home.tsx`

  * Hero section, info lab, tombol daftar antrian

  * Real-time counter antrian aktif

* [ ] **Task 3.2.2**: Halaman pendaftaran antrian

  * File: `resources/js/pages/DaftarAntrian.tsx`

  * Multi-step form dengan validasi

  * Preview data sebelum submit

* [ ] **Task 3.2.3**: Halaman dashboard antrian publik

  * File: `resources/js/pages/DashboardAntrian.tsx`

  * List antrian real-time

  * Search by nomor antrian atau NIK

* [ ] **Task 3.2.4**: Halaman cetak tiket

  * File: `resources/js/pages/CetakTiket.tsx`

  * Preview tiket dengan QR code

  * Auto-print functionality

### 3.3 Admin Panel

* [ ] **Task 3.3.1**: Dashboard admin

  * File: `resources/js/pages/admin/Dashboard.tsx`

  * Statistik antrian, grafik, summary cards

* [ ] **Task 3.3.2**: Manajemen user

  * File: `resources/js/pages/admin/Users.tsx`

  * CRUD user dengan role management

* [ ] **Task 3.3.3**: Manajemen antrian

  * File: `resources/js/pages/admin/Antrian.tsx`

  * Monitor semua antrian, filter, export

* [ ] **Task 3.3.4**: Konfigurasi sistem

  * File: `resources/js/pages/admin/Settings.tsx`

  * Setting jam operasional, jenis pemeriksaan

* [ ] **Task 3.3.5**: Laporan dan analytics

  * File: `resources/js/pages/admin/Reports.tsx`

  * Generate laporan, export Excel/PDF

### 3.4 Petugas Panel

* [ ] **Task 3.4.1**: Dashboard petugas

  * File: `resources/js/pages/petugas/Dashboard.tsx`

  * Antrian yang menunggu, quick actions

* [ ] **Task 3.4.2**: Panel pemanggilan

  * File: `resources/js/pages/petugas/Pemanggilan.tsx`

  * Tombol panggil antrian, voice control

  * Display antrian saat ini

* [ ] **Task 3.4.3**: Input hasil pemeriksaan

  * File: `resources/js/pages/petugas/InputHasil.tsx`

  * Form input hasil lab, upload file

## Phase 4: Integration & Testing (Estimasi: 3-4 hari)

### 4.1 API Integration

* [ ] **Task 4.1.1**: Implementasi API calls di frontend

  * File: `resources/js/services/api.ts`

  * Axios setup dengan interceptors

  * Error handling dan loading states

* [ ] **Task 4.1.2**: Real-time integration

  * Setup WebSocket connection di frontend

  * Event listeners untuk update antrian

* [ ] **Task 4.1.3**: Voice integration testing

  * Test Google TTS API

  * Audio playback di browser

### 4.2 Print Integration

* [ ] **Task 4.2.1**: Browser print API implementation

  * CSS untuk print layout

  * JavaScript print trigger

* [ ] **Task 4.2.2**: Thermal printer integration

  * ESC/POS command generation

  * USB/Network printer support

### 4.3 Testing & Debugging

* [ ] **Task 4.3.1**: Unit testing untuk models dan services

  * File: `tests/Unit/`

  * Test business logic dan validasi

* [ ] **Task 4.3.2**: Feature testing untuk API endpoints

  * File: `tests/Feature/`

  * Test CRUD operations dan authentication

* [ ] **Task 4.3.3**: Frontend component testing

  * Setup Jest dan React Testing Library

  * Test komponen utama

## Phase 5: Deployment & Production (Estimasi: 2-3 hari)

### 5.1 Production Setup

* [ ] **Task 5.1.1**: Environment configuration

  * Setup .env untuk production

  * Database dan cache configuration

* [ ] **Task 5.1.2**: Build optimization

  * Vite build configuration

  * Asset optimization dan minification

* [ ] **Task 5.1.3**: Server setup

  * Nginx/Apache configuration

  * SSL certificate setup

### 5.2 Performance Optimization

* [ ] **Task 5.2.1**: Database optimization

  * Query optimization dan indexing

  * Connection pooling

* [ ] **Task 5.2.2**: Caching implementation

  * Redis caching untuk data antrian

  * Browser caching untuk assets

* [ ] **Task 5.2.3**: Monitoring setup

  * Error logging dan monitoring

  * Performance metrics

### 5.3 Documentation & Training

* [ ] **Task 5.3.1**: User manual

  * Panduan penggunaan untuk admin dan petugas

  * FAQ dan troubleshooting

* [ ] **Task 5.3.2**: Technical documentation

  * API documentation

  * Deployment guide

* [ ] **Task 5.3.3**: Training materials

  * Video tutorial untuk petugas

  * Admin training guide

## Estimasi Total Waktu: 20-25 hari kerja

### Resource Requirements:

* 1 Full-stack Developer (Laravel + React)

* 1 UI/UX Designer (untuk design system)

* 1 DevOps Engineer (untuk deployment)

* 1 QA Tester (untuk testing dan bug fixing)

### Critical Dependencies:

* Google Cloud account untuk TTS API

* Thermal printer hardware dan driver

* SSL certificate untuk production

* Domain dan hosting server

### Risk Mitigation:

* Backup plan untuk voice announcement (manual announcement)

* Alternative print solution (regular printer + A4 paper)

* Offline mode untuk basic functionality

* Progressive Web App (PWA) untuk mobile access

