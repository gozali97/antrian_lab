<?php

namespace App\Services;

use App\Models\Antrian;
use App\Models\JenisPemeriksaan;
use App\Events\AntrianCreated;
use App\Events\AntrianCalled;
use App\Events\AntrianUpdated;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;

class AntrianService
{
    /**
     * Create new antrian
     */
    public function createAntrian(array $data): Antrian
    {
        return DB::transaction(function () use ($data) {
            // Generate nomor antrian
            $nomorAntrian = $this->generateNomorAntrian($data['jenis_pemeriksaan_id']);
            
            // Create antrian
            $antrian = Antrian::create([
                'nomor_antrian' => $nomorAntrian,
                'nik' => $data['nik'],
                'nama' => $data['nama'],
                'tanggal_lahir' => $data['tanggal_lahir'],
                'jenis_kelamin' => $data['jenis_kelamin'],
                'alamat' => $data['alamat'],
                'no_hp' => $data['no_hp'],
                'jenis_pemeriksaan_id' => $data['jenis_pemeriksaan_id'],
                'keluhan' => $data['keluhan'] ?? null,
                'riwayat_penyakit' => $data['riwayat_penyakit'] ?? null,
                'alergi_obat' => $data['alergi_obat'] ?? null,
                'kontak_darurat_nama' => $data['kontak_darurat_nama'] ?? null,
                'kontak_darurat_telepon' => $data['kontak_darurat_telepon'] ?? null,
                'prioritas' => $data['prioritas'] ?? 'normal',
                'status' => 'menunggu',
                'waktu_daftar' => now(),
                'user_id' => Auth::id()
            ]);

            // Broadcast event for real-time updates
            broadcast(new AntrianCreated($antrian));

            return $antrian;
        });
    }

    /**
     * Generate nomor antrian
     */
    public function generateNomorAntrian(int $jenisPemeriksaanId): string
    {
        $jenisPemeriksaan = JenisPemeriksaan::findOrFail($jenisPemeriksaanId);
        $prefix = $jenisPemeriksaan->kode;
        $today = Carbon::today();
        
        // Get last number for today
        $lastAntrian = Antrian::where('jenis_pemeriksaan_id', $jenisPemeriksaanId)
            ->whereDate('waktu_daftar', $today)
            ->orderBy('nomor_antrian', 'desc')
            ->first();
        
        $nextNumber = 1;
        if ($lastAntrian) {
            // Extract number from last antrian (e.g., LAB001 -> 1)
            $lastNumber = (int) substr($lastAntrian->nomor_antrian, -3);
            $nextNumber = $lastNumber + 1;
        }
        
        return $prefix . str_pad($nextNumber, 3, '0', STR_PAD_LEFT);
    }

    /**
     * Calculate estimated waiting time
     */
    public function calculateEstimatedTime(int $jenisPemeriksaanId): array
    {
        $jenisPemeriksaan = JenisPemeriksaan::findOrFail($jenisPemeriksaanId);
        $estimasiMenit = $jenisPemeriksaan->estimasi_waktu;
        
        // Count queue ahead
        $queueAhead = Antrian::where('jenis_pemeriksaan_id', $jenisPemeriksaanId)
            ->whereIn('status', ['menunggu', 'dipanggil'])
            ->count();
        
        $totalEstimasiMenit = $queueAhead * $estimasiMenit;
        $estimatedTime = now()->addMinutes($totalEstimasiMenit);
        
        return [
            'queue_ahead' => $queueAhead,
            'estimated_minutes' => $totalEstimasiMenit,
            'estimated_time' => $estimatedTime->format('H:i'),
            'estimated_datetime' => $estimatedTime
        ];
    }

    /**
     * Calculate average service time
     */
    public function calculateAverageServiceTime(): int
    {
        $completedAntrian = Antrian::where('status', 'selesai')
            ->whereDate('waktu_daftar', today())
            ->whereNotNull('waktu_selesai')
            ->whereNotNull('waktu_panggil')
            ->get();
        
        if ($completedAntrian->isEmpty()) {
            return 15; // Default 15 minutes
        }
        
        $totalMinutes = 0;
        $count = 0;
        
        foreach ($completedAntrian as $antrian) {
            if ($antrian->waktu_panggil && $antrian->waktu_selesai) {
                $start = Carbon::parse($antrian->waktu_panggil);
                $end = Carbon::parse($antrian->waktu_selesai);
                $totalMinutes += $start->diffInMinutes($end);
                $count++;
            }
        }
        
        return $count > 0 ? (int) ($totalMinutes / $count) : 15;
    }

    /**
     * Call next patient in queue
     */
    public function callNextPatient(int $jenisPemeriksaanId, int $petugasId): ?Antrian
    {
        return DB::transaction(function () use ($jenisPemeriksaanId, $petugasId) {
            $nextAntrian = Antrian::where('jenis_pemeriksaan_id', $jenisPemeriksaanId)
                ->where('status', 'menunggu')
                ->orderBy('prioritas', 'desc') // emergency > urgent > normal
                ->orderBy('waktu_daftar', 'asc')
                ->first();
            
            if (!$nextAntrian) {
                return null;
            }
            
            // Update status to dipanggil
            $nextAntrian->update([
                'status' => 'dipanggil',
                'waktu_panggil' => now()
            ]);
            
            // Create pemanggilan record
            $nextAntrian->pemanggilan()->create([
                'user_id' => $petugasId,
                'jenis_panggilan' => 'pertama',
                'waktu_panggil' => now(),
                'berhasil' => true
            ]);
            
            // Broadcast event
            broadcast(new AntrianCalled($nextAntrian));
            
            return $nextAntrian;
        });
    }

    /**
     * Start examination
     */
    public function startExamination(Antrian $antrian, int $petugasId): Antrian
    {
        return DB::transaction(function () use ($antrian, $petugasId) {
            $antrian->update([
                'status' => 'sedang_diperiksa'
            ]);
            
            // Update pemanggilan status
            $antrian->pemanggilan()->where('user_id', $petugasId)
                ->latest()
                ->first()
                ?->update([
                    'catatan' => 'Pemeriksaan dimulai'
                ]);
            
            // Broadcast event
            broadcast(new AntrianUpdated($antrian, 'started'));
            
            return $antrian;
        });
    }

    /**
     * Complete examination
     */
    public function completeExamination(Antrian $antrian, int $petugasId, ?string $catatan = null): Antrian
    {
        return DB::transaction(function () use ($antrian, $petugasId, $catatan) {
            $antrian->update([
                'status' => 'selesai',
                'waktu_selesai' => now()
            ]);
            
            // Update pemanggilan status
            $antrian->pemanggilan()->where('user_id', $petugasId)
                ->latest()
                ->first()
                ?->update([
                    'catatan' => $catatan ?? 'Pemeriksaan selesai'
                ]);
            
            // Broadcast event
            broadcast(new AntrianUpdated($antrian, 'completed'));
            
            return $antrian;
        });
    }

    /**
     * Cancel antrian
     */
    public function cancelAntrian(Antrian $antrian, ?string $alasan = null): Antrian
    {
        return DB::transaction(function () use ($antrian, $alasan) {
            $antrian->update([
                'status' => 'batal'
            ]);
            
            // Broadcast event
            broadcast(new AntrianUpdated($antrian, 'cancelled'));
            
            return $antrian;
        });
    }

    /**
     * Get queue statistics for today
     */
    public function getTodayStatistics(): array
    {
        $today = Carbon::today();
        
        return [
            'total_antrian' => Antrian::whereDate('waktu_daftar', $today)->count(),
            'menunggu' => Antrian::whereDate('waktu_daftar', $today)->where('status', 'menunggu')->count(),
            'dipanggil' => Antrian::whereDate('waktu_daftar', $today)->where('status', 'dipanggil')->count(),
            'sedang_diperiksa' => Antrian::whereDate('waktu_daftar', $today)->where('status', 'sedang_diperiksa')->count(),
            'selesai' => Antrian::whereDate('waktu_daftar', $today)->where('status', 'selesai')->count(),
            'batal' => Antrian::whereDate('waktu_daftar', $today)->where('status', 'batal')->count(),
            'rata_rata_waktu' => $this->calculateAverageServiceTime()
        ];
    }

    /**
     * Get queue by jenis pemeriksaan
     */
    public function getQueueByJenisPemeriksaan(int $jenisPemeriksaanId): array
    {
        $antrian = Antrian::with('user')
            ->where('jenis_pemeriksaan_id', $jenisPemeriksaanId)
            ->whereDate('waktu_daftar', today())
            ->whereIn('status', ['menunggu', 'dipanggil', 'sedang_diperiksa'])
            ->orderBy('prioritas', 'desc')
            ->orderBy('waktu_daftar', 'asc')
            ->get();
        
        return [
            'antrian' => $antrian,
            'total' => $antrian->count(),
            'menunggu' => $antrian->where('status', 'menunggu')->count(),
            'dipanggil' => $antrian->where('status', 'dipanggil')->count(),
            'sedang_diperiksa' => $antrian->where('status', 'sedang_diperiksa')->count()
        ];
    }
}