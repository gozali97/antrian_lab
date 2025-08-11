<?php

namespace App\Http\Controllers;

use App\Models\JenisPemeriksaan;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\Validator;

class JenisPemeriksaanController extends Controller
{
    /**
     * Display a listing of the resource.
     * This is a public endpoint for registration forms
     */
    public function index(Request $request): JsonResponse
    {
        try {
            $query = JenisPemeriksaan::query();

            // Filter by active status if requested
            if ($request->has('aktif')) {
                $query->where('aktif', $request->boolean('aktif'));
            } else {
                // Default to only active items for public access
                $query->where('aktif', true);
            }

            // Search functionality
            if ($request->has('search')) {
                $search = $request->search;
                $query->where(function($q) use ($search) {
                    $q->where('nama', 'like', "%{$search}%")
                      ->orWhere('kode', 'like', "%{$search}%")
                      ->orWhere('deskripsi', 'like', "%{$search}%");
                });
            }

            $jenisPemeriksaan = $query->orderBy('nama')->get();

            return response()->json([
                'status' => true,
                'data' => $jenisPemeriksaan
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'status' => false,
                'message' => 'Gagal mengambil data jenis pemeriksaan: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Store a newly created resource in storage.
     * Admin only
     */
    public function store(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'kode' => 'required|string|max:10|unique:jenis_pemeriksaan,kode',
            'nama' => 'required|string|max:255',
            'deskripsi' => 'nullable|string',
            'estimasi_waktu' => 'required|integer|min:1|max:480', // max 8 hours in minutes
            'harga' => 'required|numeric|min:0',
            'aktif' => 'boolean'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => false,
                'message' => 'Validasi gagal',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $jenisPemeriksaan = JenisPemeriksaan::create($validator->validated());

            return response()->json([
                'status' => true,
                'message' => 'Jenis pemeriksaan berhasil dibuat',
                'data' => $jenisPemeriksaan
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'status' => false,
                'message' => 'Gagal membuat jenis pemeriksaan: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(JenisPemeriksaan $jenisPemeriksaan): JsonResponse
    {
        try {
            // Load related antrian count
            $jenisPemeriksaan->loadCount('antrian');

            return response()->json([
                'status' => true,
                'data' => $jenisPemeriksaan
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'status' => false,
                'message' => 'Gagal mengambil data jenis pemeriksaan: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Update the specified resource in storage.
     * Admin only
     */
    public function update(Request $request, JenisPemeriksaan $jenisPemeriksaan): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'kode' => [
                'required',
                'string',
                'max:10',
                Rule::unique('jenis_pemeriksaan', 'kode')->ignore($jenisPemeriksaan->id)
            ],
            'nama' => 'required|string|max:255',
            'deskripsi' => 'nullable|string',
            'estimasi_waktu' => 'required|integer|min:1|max:480', // max 8 hours in minutes
            'harga' => 'required|numeric|min:0',
            'aktif' => 'boolean'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => false,
                'message' => 'Validasi gagal',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $jenisPemeriksaan->update($validator->validated());

            return response()->json([
                'status' => true,
                'message' => 'Jenis pemeriksaan berhasil diupdate',
                'data' => $jenisPemeriksaan
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'status' => false,
                'message' => 'Gagal mengupdate jenis pemeriksaan: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Remove the specified resource from storage.
     * Admin only
     */
    public function destroy(JenisPemeriksaan $jenisPemeriksaan): JsonResponse
    {
        try {
            // Check if there are any antrian using this jenis pemeriksaan
            $antrianCount = $jenisPemeriksaan->antrian()->count();

            if ($antrianCount > 0) {
                return response()->json([
                    'status' => false,
                    'message' => 'Tidak dapat menghapus jenis pemeriksaan yang masih digunakan oleh antrian'
                ], 400);
            }

            $jenisPemeriksaan->delete();

            return response()->json([
                'status' => true,
                'message' => 'Jenis pemeriksaan berhasil dihapus'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'status' => false,
                'message' => 'Gagal menghapus jenis pemeriksaan: ' . $e->getMessage()
            ], 500);
        }
    }
}
