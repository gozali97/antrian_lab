# Dokumentasi Arsitektur Teknis - Sistem Antrian Lab

## 1. Architecture Design

```mermaid
graph TD
    A[User Browser] --> B[React Frontend Application]
    B --> C[Laravel Backend API]
    C --> D[MySQL Database]
    C --> E[Redis Cache]
    C --> F[Google Text-to-Speech API]
    C --> G[Print Service]
    C --> H[WebSocket Server]
    
    subgraph "Frontend Layer"
        B
    end
    
    subgraph "Backend Layer"
        C
        E
        H
    end
    
    subgraph "Data Layer"
        D
    end
    
    subgraph "External Services"
        F
        G
    end
```

## 2. Technology Description

* Frontend: React\@19 + Inertia.js\@2 + TailwindCSS\@4 + TypeScript\@5

* Backend: Laravel\@12 + PHP\@8.2

* Database: MySQL\@8.0

* Cache: Redis\@7

* Real-time: Laravel WebSockets + Pusher

* Voice: Google Text-to-Speech API

* Print: Browser Print API + Thermal Printer Support

## 3. Route Definitions

| Route        | Purpose                                                       |
| ------------ | ------------------------------------------------------------- |
| /            | Halaman beranda dengan informasi lab dan akses daftar antrian |
| /daftar      | Halaman pendaftaran antrian dengan form multi-step            |
| /dashboard   | Dashboard monitoring antrian real-time untuk pasien           |
| /admin       | Panel admin untuk manajemen sistem dan laporan                |
| /petugas     | Panel petugas untuk pemanggilan dan input data                |
| /cetak/{id}  | Halaman cetak tiket dengan auto-print functionality           |
| /login       | Halaman login untuk petugas dan admin                         |
| /api/antrian | API endpoint untuk operasi CRUD antrian                       |

## 4. API Definitions

### 4.1 Core API

**Pendaftaran Antrian**

```
POST /api/antrian
```

Request:

| Param Name         | Param Type | isRequired | Description               |
| ------------------ | ---------- | ---------- | ------------------------- |
| nik                | string     | true       | NIK/KTP pasien (16 digit) |
| nama               | string     | true       | Nama lengkap pasien       |
| alamat             | string     | true       | Alamat lengkap pasien     |
| no\_hp             | string     | true       | Nomor HP aktif            |
| jenis\_pemeriksaan | string     | true       | Kode jenis pemeriksaan    |
| tanggal\_lahir     | date       | true       | Tanggal lahir pasien      |

Response:

| Param Name      | Param Type | Description                    |
| --------------- | ---------- | ------------------------------ |
| status          | boolean    | Status berhasil/gagal          |
| data            | object     | Data antrian yang dibuat       |
| nomor\_antrian  | string     | Nomor antrian yang di-generate |
| estimasi\_waktu | integer    | Estimasi waktu tunggu (menit)  |

Example:

```json
{
  "nik": "1234567890123456",
  "nama": "John Doe",
  "alamat": "Jl. Contoh No. 123",
  "no_hp": "081234567890",
  "jenis_pemeriksaan": "LAB_DARAH",
  "tanggal_lahir": "1990-01-01"
}
```

**Pemanggilan Antrian**

```
POST /api/antrian/{id}/panggil
```

Request:

| Param Name  | Param Type | isRequired | Description               |
| ----------- | ---------- | ---------- | ------------------------- |
| petugas\_id | integer    | true       | ID petugas yang memanggil |
| counter     | string     | true       | Nomor counter/ruangan     |

Response:

| Param Name | Param Type | Description                  |
| ---------- | ---------- | ---------------------------- |
| status     | boolean    | Status pemanggilan           |
| voice\_url | string     | URL audio untuk announcement |
| message    | string     | Pesan konfirmasi             |

**Real-time Status Update**

```
GET /api/antrian/status
```

Response:

| Param Name        | Param Type | Description                    |
| ----------------- | ---------- | ------------------------------ |
| antrian\_aktif    | array      | List antrian yang sedang aktif |
| total\_menunggu   | integer    | Jumlah antrian menunggu        |
| rata\_rata\_waktu | integer    | Rata-rata waktu pelayanan      |

## 5. Server Architecture Diagram

```mermaid
graph TD
    A[Client / Frontend] --> B[Route Controller]
    B --> C[Service Layer]
    C --> D[Repository Layer]
    D --> E[(MySQL Database)]
    
    C --> F[Cache Layer]
    F --> G[(Redis)]
    
    C --> H[Queue System]
    H --> I[Job Workers]
    
    C --> J[WebSocket Handler]
    J --> K[Pusher/Broadcasting]
    
    C --> L[External API Service]
    L --> M[Google TTS API]
    L --> N[Print Service]
    
    subgraph "Laravel Backend"
        B
        C
        D
        F
        H
        I
        J
        L
    end
```

## 6. Data Model

### 6.1 Data Model Definition

```mermaid
erDiagram
    USERS ||--o{ ANTRIAN : creates
    USERS ||--o{ PEMANGGILAN : handles
    ANTRIAN ||--o{ PEMANGGILAN : has
    ANTRIAN ||--o{ HASIL_LAB : produces
    JENIS_PEMERIKSAAN ||--o{ ANTRIAN : categorizes
    
    USERS {
        int id PK
        string name
        string email
        string password
        enum role
        timestamp created_at
        timestamp updated_at
    }
    
    ANTRIAN {
        int id PK
        string nomor_antrian UK
        string nik
        string nama
        string alamat
        string no_hp
        date tanggal_lahir
        int jenis_pemeriksaan_id FK
        enum status
        timestamp waktu_daftar
        timestamp waktu_panggil
        timestamp waktu_selesai
        int user_id FK
        timestamp created_at
        timestamp updated_at
    }
    
    PEMANGGILAN {
        int id PK
        int antrian_id FK
        int petugas_id FK
        string counter
        timestamp waktu_panggil
        boolean voice_played
        timestamp created_at
    }
    
    HASIL_LAB {
        int id PK
        int antrian_id FK
        text hasil_pemeriksaan
        string file_path
        int petugas_id FK
        timestamp created_at
        timestamp updated_at
    }
    
    JENIS_PEMERIKSAAN {
        int id PK
        string kode UK
        string nama
        text deskripsi
        int estimasi_waktu
        decimal harga
        boolean aktif
        timestamp created_at
        timestamp updated_at
    }
```

### 6.2 Data Definition Language

**Users Table (Enhanced)**

```sql
-- Modify existing users table
ALTER TABLE users ADD COLUMN role ENUM('admin', 'petugas', 'pasien') DEFAULT 'pasien';
ALTER TABLE users ADD COLUMN no_hp VARCHAR(15) NULL;
ALTER TABLE users ADD COLUMN alamat TEXT NULL;
ALTER TABLE users ADD COLUMN nik VARCHAR(16) UNIQUE NULL;
ALTER TABLE users ADD COLUMN tanggal_lahir DATE NULL;
ALTER TABLE users ADD COLUMN is_active BOOLEAN DEFAULT TRUE;

-- Create index
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_nik ON users(nik);
```

**Jenis Pemeriksaan Table**

```sql
CREATE TABLE jenis_pemeriksaan (
    id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
    kode VARCHAR(20) UNIQUE NOT NULL,
    nama VARCHAR(100) NOT NULL,
    deskripsi TEXT,
    estimasi_waktu INT DEFAULT 30 COMMENT 'dalam menit',
    harga DECIMAL(10,2) DEFAULT 0,
    aktif BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Insert initial data
INSERT INTO jenis_pemeriksaan (kode, nama, deskripsi, estimasi_waktu, harga) VALUES
('LAB_DARAH', 'Pemeriksaan Darah Lengkap', 'Pemeriksaan darah rutin meliputi Hb, Leukosit, Trombosit', 15, 75000),
('LAB_URINE', 'Pemeriksaan Urine Lengkap', 'Pemeriksaan urine rutin dan mikroskopis', 10, 50000),
('LAB_GULA', 'Pemeriksaan Gula Darah', 'Pemeriksaan kadar gula darah puasa dan sewaktu', 5, 25000),
('LAB_KOLESTEROL', 'Pemeriksaan Kolesterol', 'Pemeriksaan profil lipid lengkap', 15, 85000);
```

**Antrian Table**

```sql
CREATE TABLE antrian (
    id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
    nomor_antrian VARCHAR(20) UNIQUE NOT NULL,
    nik VARCHAR(16) NOT NULL,
    nama VARCHAR(100) NOT NULL,
    alamat TEXT NOT NULL,
    no_hp VARCHAR(15) NOT NULL,
    tanggal_lahir DATE NOT NULL,
    jenis_pemeriksaan_id BIGINT UNSIGNED NOT NULL,
    status ENUM('menunggu', 'dipanggil', 'sedang_diperiksa', 'selesai', 'batal') DEFAULT 'menunggu',
    waktu_daftar TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    waktu_panggil TIMESTAMP NULL,
    waktu_selesai TIMESTAMP NULL,
    user_id BIGINT UNSIGNED NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (jenis_pemeriksaan_id) REFERENCES jenis_pemeriksaan(id),
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Create indexes
CREATE INDEX idx_antrian_status ON antrian(status);
CREATE INDEX idx_antrian_waktu_daftar ON antrian(waktu_daftar);
CREATE INDEX idx_antrian_nomor ON antrian(nomor_antrian);
CREATE INDEX idx_antrian_nik ON antrian(nik);
```

**Pemanggilan Table**

```sql
CREATE TABLE pemanggilan (
    id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
    antrian_id BIGINT UNSIGNED NOT NULL,
    petugas_id BIGINT UNSIGNED NOT NULL,
    counter VARCHAR(10
```

