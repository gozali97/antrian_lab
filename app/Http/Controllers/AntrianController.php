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
    public function store(StoreAntrianRequest $request): JsonResponse
    {
        try {
            $antrian = $this->antrianService->createAntrian($request->validated());
            
            return response()->json([
                'status' => true,
                'message' => 'Antrian berhasil dibuat',
                'data' => $antrian->load('jenisPemeriksaan'),
                'nomor_antrian' => $antrian->nomor_antrian,
                'estimasi_waktu' => $this->antrianService->calculateEstimatedTime($antrian->jenis_pemeriksaan_id)
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'status' => false,
                'message' => 'Gagal membuat antrian: ' . $e->getMessage()
            ], 500);
        }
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
    public function status(): JsonResponse
    {
        $antrianAktif = Antrian::with('jenisPemeriksaan')
            ->whereIn('status', ['menunggu', 'dipanggil', 'sedang_diperiksa'])
            ->orderBy('waktu_daftar')
            ->get();

        $totalMenunggu = Antrian::where('status', 'menunggu')->count();
        
        $rataRataWaktu = $this->antrianService->calculateAverageServiceTime();

        return response()->json([
            'status' => true,
            'antrian_aktif' => $antrianAktif,
            'total_menunggu' => $totalMenunggu,
            'rata_rata_waktu' => $rataRataWaktu
        ]);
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
}