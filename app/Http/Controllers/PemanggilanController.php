<?php

namespace App\Http\Controllers;

use App\Models\Antrian;
use App\Models\JenisPemeriksaan;
use App\Services\AntrianService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class PemanggilanController extends Controller
{
    protected $antrianService;

    public function __construct(AntrianService $antrianService)
    {
        $this->antrianService = $antrianService;
    }

    /**
     * Dashboard petugas: data dari database (bukan dummy)
     */
    public function dashboard(Request $request): Response
    {
        $today = now()->toDateString();

        // Ambil antrian aktif hari ini
        $antrianAktif = Antrian::with('jenisPemeriksaan')
            ->whereDate('waktu_daftar', $today)
            ->whereIn('status', ['menunggu', 'dipanggil', 'sedang_diperiksa'])
            ->orderBy('waktu_daftar', 'asc')
            ->get();

        // Pemetaan ke bentuk yang dipakai UI Dashboard petugas
        $queues = $antrianAktif->map(function (Antrian $a) {
            $estimasiMenit = optional($a->jenisPemeriksaan)->estimasi_waktu ?? 15;
            $estimasi = optional($a->waktu_daftar)
                ? now()->parse($a->waktu_daftar)->addMinutes($estimasiMenit)->toDateTimeString()
                : null;

            return [
                'id' => (string) $a->id,
                'queue_number' => $a->nomor_antrian,
                'patient_name' => $a->nama,
                'patient_phone' => $a->no_hp,
                'lab_type' => optional($a->jenisPemeriksaan)->nama,
                'registration_time' => optional($a->waktu_daftar)->toDateTimeString(),
                'estimated_time' => $estimasi,
                // Map status BE -> FE
                'status' => $a->status === 'sedang_diperiksa' ? 'sedang_dilayani' : $a->status,
                'counter' => null,
                'notes' => null,
            ];
        });

        // Tentukan antrian aktif saat ini (prioritas sedang_diperiksa, lalu dipanggil)
        $current = $antrianAktif->firstWhere('status', 'sedang_diperiksa')
            ?? $antrianAktif->firstWhere('status', 'dipanggil');

        $currentQueue = $current ? [
            'id' => (string) $current->id,
            'queue_number' => $current->nomor_antrian,
            'patient_name' => $current->nama,
            'patient_phone' => $current->no_hp,
            'lab_type' => optional($current->jenisPemeriksaan)->nama,
            'registration_time' => optional($current->waktu_daftar)->toDateTimeString(),
            'estimated_time' => optional($current->waktu_daftar)
                ? now()->parse($current->waktu_daftar)->addMinutes(optional($current->jenisPemeriksaan)->estimasi_waktu ?? 15)->toDateTimeString()
                : null,
            'status' => $current->status === 'sedang_diperiksa' ? 'sedang_dilayani' : $current->status,
            'counter' => null,
        ] : null;

        // Statistik sederhana
        $stats = [
            'totalToday' => Antrian::whereDate('waktu_daftar', $today)->count(),
            'waiting' => Antrian::whereDate('waktu_daftar', $today)->where('status', 'menunggu')->count(),
            'inProgress' => Antrian::whereDate('waktu_daftar', $today)->where('status', 'sedang_diperiksa')->count(),
            'completed' => Antrian::whereDate('waktu_daftar', $today)->where('status', 'selesai')->count(),
            'myQueue' => $antrianAktif->count(),
            'avgServiceTime' => $this->antrianService->calculateAverageServiceTime(),
        ];

        return Inertia::render('petugas/Dashboard', [
            'queues' => $queues,
            'stats' => $stats,
            'currentQueue' => $currentQueue,
            'myCounter' => (int) ($request->user()->counter ?? 1),
            'user' => [
                'id' => (string) $request->user()->id,
                'name' => $request->user()->name,
                'role' => $request->user()->role,
            ]
        ]);
    }

    /**
     * Render halaman pemanggilan dengan data awal melalui Inertia (tanpa axios/fetch).
     */
    public function index(Request $request): Response
    {
        // Ambil antrian aktif untuk hari ini (menunggu, dipanggil, sedang_diperiksa)
        $queues = Antrian::with('jenisPemeriksaan')
            ->whereDate('waktu_daftar', today())
            ->whereIn('status', ['menunggu', 'dipanggil', 'sedang_diperiksa'])
            ->orderBy('waktu_daftar', 'asc')
            ->get()
            ->map(function ($a) {
                return [
                    'id' => (string) $a->id,
                    'nomor_antrian' => $a->nomor_antrian,
                    'nama' => $a->nama,
                    'no_hp' => $a->no_hp,
                    'alamat' => $a->alamat,
                    'tanggal_lahir' => optional($a->tanggal_lahir)->toDateString(),
                    'jenis_pemeriksaan_id' => $a->jenis_pemeriksaan_id,
                    'status' => $a->status,
                    'waktu_daftar' => optional($a->waktu_daftar)->toDateTimeString(),
                    'waktu_panggil' => optional($a->waktu_panggil)->toDateTimeString(),
                    'jenis_pemeriksaan' => $a->jenisPemeriksaan ? [
                        'nama' => $a->jenisPemeriksaan->nama,
                        'estimasi_waktu' => $a->jenisPemeriksaan->estimasi_waktu,
                    ] : null,
                ];
            });

        return Inertia::render('petugas/Pemanggilan', [
            'queues' => $queues,
            'myCounter' => (int) ($request->user()->counter ?? 1),
            'callSettings' => [
                'volume' => 80,
                'repeatCount' => 3,
                'intervalBetweenCalls' => 5,
                'enableVoiceAnnouncement' => true,
                'language' => 'id',
            ],
        ]);
    }

    /**
     * Call next patient in queue for specific jenis pemeriksaan
     */
    public function callNext(Request $request, JenisPemeriksaan $jenisPemeriksaan)
    {
        try {
            $petugasId = Auth::id();
            $nextAntrian = $this->antrianService->callNextPatient($jenisPemeriksaan->id, $petugasId);

            if (!$nextAntrian) {
                if ($request->expectsJson()) {
                    return response()->json([
                        'status' => false,
                        'message' => 'Tidak ada antrian yang menunggu untuk jenis pemeriksaan ini'
                    ], 404);
                }
                return back()->with('error', 'Tidak ada antrian yang menunggu untuk jenis pemeriksaan ini');
            }

            if ($request->expectsJson()) {
                return response()->json([
                    'status' => true,
                    'message' => 'Antrian berhasil dipanggil',
                    'data' => $nextAntrian->load(['jenisPemeriksaan', 'pemanggilan.petugas'])
                ]);
            }

            return back()->with('success', 'Antrian berhasil dipanggil');
        } catch (\Exception $e) {
            if ($request->expectsJson()) {
                return response()->json([
                    'status' => false,
                    'message' => 'Gagal memanggil antrian: ' . $e->getMessage()
                ], 500);
            }
            return back()->with('error', 'Gagal memanggil antrian: ' . $e->getMessage());
        }
    }

    /**
     * Call specific antrian
     */
    public function callAntrian(Request $request, Antrian $antrian)
    {
        try {
            if ($antrian->status !== 'menunggu') {
                if ($request->expectsJson()) {
                    return response()->json([
                        'status' => false,
                        'message' => 'Antrian tidak dalam status menunggu'
                    ], 400);
                }
                return back()->with('error', 'Antrian tidak dalam status menunggu');
            }

            $petugasId = Auth::id();
            $antrian->update([
                'status' => 'dipanggil',
                'waktu_dipanggil' => now()
            ]);

            // Create pemanggilan record
            $antrian->pemanggilan()->create([
                'petugas_id' => $petugasId,
                'waktu_panggil' => now(),
                'status' => 'dipanggil'
            ]);

            // Broadcast event
            broadcast(new \App\Events\AntrianCalled($antrian));

            if ($request->expectsJson()) {
                return response()->json([
                    'status' => true,
                    'message' => 'Antrian berhasil dipanggil',
                    'data' => $antrian->load(['jenisPemeriksaan', 'pemanggilan.petugas'])
                ]);
            }

            return back()->with('success', 'Antrian berhasil dipanggil');
        } catch (\Exception $e) {
            if ($request->expectsJson()) {
                return response()->json([
                    'status' => false,
                    'message' => 'Gagal memanggil antrian: ' . $e->getMessage()
                ], 500);
            }
            return back()->with('error', 'Gagal memanggil antrian: ' . $e->getMessage());
        }
    }

    /**
     * Start examination for antrian
     */
    public function startExamination(Request $request, Antrian $antrian)
    {
        try {
            if ($antrian->status !== 'dipanggil') {
                if ($request->expectsJson()) {
                    return response()->json([
                        'status' => false,
                        'message' => 'Antrian belum dipanggil'
                    ], 400);
                }
                return back()->with('error', 'Antrian belum dipanggil');
            }

            $petugasId = Auth::id();
            $updatedAntrian = $this->antrianService->startExamination($antrian, $petugasId);

            if ($request->expectsJson()) {
                return response()->json([
                    'status' => true,
                    'message' => 'Pemeriksaan dimulai',
                    'data' => $updatedAntrian->load(['jenisPemeriksaan', 'pemanggilan.petugas'])
                ]);
            }

            return back()->with('success', 'Pemeriksaan dimulai');
        } catch (\Exception $e) {
            if ($request->expectsJson()) {
                return response()->json([
                    'status' => false,
                    'message' => 'Gagal memulai pemeriksaan: ' . $e->getMessage()
                ], 500);
            }
            return back()->with('error', 'Gagal memulai pemeriksaan: ' . $e->getMessage());
        }
    }

    /**
     * Complete examination for antrian
     */
    public function completeExamination(Request $request, Antrian $antrian)
    {
        try {
            if ($antrian->status !== 'sedang_diperiksa') {
                if ($request->expectsJson()) {
                    return response()->json([
                        'status' => false,
                        'message' => 'Antrian tidak sedang diperiksa'
                    ], 400);
                }
                return back()->with('error', 'Antrian tidak sedang diperiksa');
            }

            $petugasId = Auth::id();
            $catatan = $request->input('catatan');
            $updatedAntrian = $this->antrianService->completeExamination($antrian, $petugasId, $catatan);

            if ($request->expectsJson()) {
                return response()->json([
                    'status' => true,
                    'message' => 'Pemeriksaan selesai',
                    'data' => $updatedAntrian->load(['jenisPemeriksaan', 'pemanggilan.petugas'])
                ]);
            }

            return back()->with('success', 'Pemeriksaan selesai');
        } catch (\Exception $e) {
            if ($request->expectsJson()) {
                return response()->json([
                    'status' => false,
                    'message' => 'Gagal menyelesaikan pemeriksaan: ' . $e->getMessage()
                ], 500);
            }
            return back()->with('error', 'Gagal menyelesaikan pemeriksaan: ' . $e->getMessage());
        }
    }
}
