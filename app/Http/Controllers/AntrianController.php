<?php

namespace App\Http\Controllers;

use App\Models\Antrian;
use App\Models\JenisPemeriksaan;
use App\Http\Requests\StoreAntrianRequest;
use App\Http\Requests\UpdateAntrianRequest;
use App\Services\AntrianService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class AntrianController extends Controller
{
    protected $antrianService;

    public function __construct(AntrianService $antrianService)
    {
        $this->antrianService = $antrianService;
    }

    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): JsonResponse|Response
    {
        $query = Antrian::with(['jenisPemeriksaan', 'user'])
            ->orderBy('waktu_daftar', 'desc');

        // Filter by status if provided
        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        // Filter by date if provided
        if ($request->has('tanggal')) {
            $query->whereDate('waktu_daftar', $request->tanggal);
        }

        // Search by nomor antrian or NIK
        if ($request->has('search')) {
            $search = $request->search;
            $query->where(function($q) use ($search) {
                $q->where('nomor_antrian', 'like', "%{$search}%")
                  ->orWhere('nik', 'like', "%{$search}%")
                  ->orWhere('nama', 'like', "%{$search}%");
            });
        }

        $antrian = $query->paginate(15);

        if ($request->expectsJson()) {
            return response()->json([
                'status' => true,
                'data' => $antrian
            ]);
        }

        return Inertia::render('admin/Antrian', [
            'antrian' => $antrian,
            'filters' => $request->only(['status', 'tanggal', 'search'])
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create(): Response
    {
        $jenisPemeriksaan = JenisPemeriksaan::where('aktif', true)->get();

        return Inertia::render('DaftarAntrian', [
            'jenisPemeriksaan' => $jenisPemeriksaan
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreAntrianRequest $request)
    {
        try {
            $antrian = $this->antrianService->createAntrian($request->validated());

            // Redirect langsung ke halaman cetak tiket
            return redirect()->route('cetak', ['id' => $antrian->id]);
        } catch (\Exception $e) {
            return back()->withErrors([
                'form' => 'Gagal membuat antrian: ' . $e->getMessage()
            ])->withInput();
        }
    }

    /**
     * Tampilkan halaman cetak tiket antrian
     */
    public function cetak(Antrian $id): Response
    {
        $antrian = $id->load('jenisPemeriksaan');

        // Hitung posisi antrian sederhana (jumlah yang dibuat sebelum dan masih aktif)
        $posisi = Antrian::whereDate('waktu_daftar', today())
            ->whereIn('status', ['menunggu', 'dipanggil', 'sedang_diperiksa'])
            ->where('waktu_daftar', '<=', $antrian->waktu_daftar)
            ->count();

        $antrianData = [
            'id' => $antrian->id,
            'nomorAntrian' => $antrian->nomor_antrian,
            'namaPasien' => $antrian->nama,
            'jenisLab' => optional($antrian->jenisPemeriksaan)->nama,
            'waktuDaftar' => optional($antrian->waktu_daftar)->toDateTimeString(),
            'estimasiWaktu' => optional($antrian->jenisPemeriksaan)->estimasi_waktu ? optional($antrian->jenisPemeriksaan)->estimasi_waktu . ' menit' : null,
            'status' => match($antrian->status) {
                'sedang_diperiksa' => 'sedang_dilayani',
                'batal' => 'dibatalkan',
                default => $antrian->status,
            },
            'qrCode' => 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=' . urlencode($antrian->nomor_antrian),
            'posisiAntrian' => $posisi,
        ];

        return Inertia::render('CetakTiket', [
            'antrian' => $antrianData,
            'success' => true,
            'message' => 'Antrian berhasil dibuat',
        ]);
    }

    /**
     * Display the specified resource.
     */
    public function show(Antrian $antrian): JsonResponse|Response
    {
        $antrian->load(['jenisPemeriksaan', 'user', 'pemanggilan.petugas', 'hasilLab']);

        if (request()->expectsJson()) {
            return response()->json([
                'status' => true,
                'data' => $antrian
            ]);
        }

        return Inertia::render('CetakTiket', [
            'antrian' => $antrian
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateAntrianRequest $request, Antrian $antrian): JsonResponse
    {
        try {
            $antrian->update($request->validated());

            return response()->json([
                'status' => true,
                'message' => 'Antrian berhasil diupdate',
                'data' => $antrian->load('jenisPemeriksaan')
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'status' => false,
                'message' => 'Gagal mengupdate antrian: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Antrian $antrian): JsonResponse
    {
        try {
            $antrian->delete();

            return response()->json([
                'status' => true,
                'message' => 'Antrian berhasil dihapus'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'status' => false,
                'message' => 'Gagal menghapus antrian: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get real-time status of antrian
     */
    public function status(Request $request): JsonResponse|Response
    {
        $antrianAktif = Antrian::with('jenisPemeriksaan')
            ->whereDate('waktu_daftar', today())
            ->whereIn('status', ['menunggu', 'dipanggil', 'sedang_diperiksa'])
            ->orderBy('waktu_daftar')
            ->get();

        $totalMenunggu = Antrian::whereDate('waktu_daftar', today())->where('status', 'menunggu')->count();

        $rataRataWaktu = $this->antrianService->calculateAverageServiceTime();

        $data = [
            'antrian_aktif' => $antrianAktif,
            'total_menunggu' => $totalMenunggu,
            'rata_rata_waktu' => $rataRataWaktu
        ];

        if ($request->expectsJson()) {
            return response()->json([
                'status' => true,
                ...$data
            ]);
        }

        return Inertia::render('DashboardAntrian', $data);
    }

    /**
     * Cancel antrian
     */
    public function cancel(Antrian $antrian): JsonResponse
    {
        try {
            if ($antrian->status !== 'menunggu') {
                return response()->json([
                    'status' => false,
                    'message' => 'Antrian tidak dapat dibatalkan'
                ], 400);
            }

            $antrian->update(['status' => 'batal']);

            return response()->json([
                'status' => true,
                'message' => 'Antrian berhasil dibatalkan'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'status' => false,
                'message' => 'Gagal membatalkan antrian: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Call antrian
     */
    public function panggil(Request $request, Antrian $antrian)
    {
        try {
            if ($antrian->status !== 'menunggu') {
                return back()->with('error', 'Antrian tidak dalam status menunggu');
            }

            $petugasId = $request->input('petugas_id', Auth::id());

            $antrian->update([
                'status' => 'dipanggil',
                'waktu_panggil' => now()
            ]);

            // Create pemanggilan record
            $antrian->pemanggilan()->create([
                'user_id' => $petugasId,
                'jenis_panggilan' => 'pertama',
                'waktu_panggil' => now(),
                'berhasil' => true
            ]);

            // Broadcast event
            $counter = $request->input('counter');
            $petugas = $antrian->pemanggilan()->with('user')->latest()->first()?->user;
            broadcast(new \App\Events\AntrianCalled($antrian, $counter, $petugas));

            return back()->with('success', 'Antrian berhasil dipanggil');
        } catch (\Exception $e) {
            return back()->with('error', 'Gagal memanggil antrian: ' . $e->getMessage());
        }
    }

    /**
     * Start service for antrian
     */
    public function mulaiLayanan(Request $request, Antrian $antrian)
    {
        try {
            if ($antrian->status !== 'dipanggil') {
                return back()->with('error', 'Antrian belum dipanggil');
            }

            $petugasId = $request->input('petugas_id', Auth::id());
            $updatedAntrian = $this->antrianService->startExamination($antrian, $petugasId);

            return back()->with('success', 'Layanan dimulai');
        } catch (\Exception $e) {
            return back()->with('error', 'Gagal memulai layanan: ' . $e->getMessage());
        }
    }

    /**
     * Complete service for antrian
     */
    public function selesaiLayanan(Request $request, Antrian $antrian)
    {
        try {
            if ($antrian->status !== 'sedang_diperiksa') {
                return back()->with('error', 'Antrian tidak sedang diperiksa');
            }

            $petugasId = $request->input('petugas_id', Auth::id());
            $catatan = $request->input('catatan');
            $updatedAntrian = $this->antrianService->completeExamination($antrian, $petugasId, $catatan);

            return back()->with('success', 'Layanan selesai');
        } catch (\Exception $e) {
            return back()->with('error', 'Gagal menyelesaikan layanan: ' . $e->getMessage());
        }
    }

    /**
     * Cancel antrian (batal)
     */
    public function batal(Request $request, Antrian $antrian)
    {
        try {
            if (!in_array($antrian->status, ['menunggu', 'dipanggil'])) {
                return back()->with('error', 'Antrian tidak dapat dibatalkan');
            }

            $antrian->update([
                'status' => 'dibatalkan',
                'waktu_batal' => now()
            ]);

            // Broadcast event
            broadcast(new \App\Events\AntrianUpdated($antrian));

            return back()->with('success', 'Antrian berhasil dibatalkan');
        } catch (\Exception $e) {
            return back()->with('error', 'Gagal membatalkan antrian: ' . $e->getMessage());
        }
    }
}
