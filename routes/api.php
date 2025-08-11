<?php

use App\Http\Controllers\AntrianController;
use App\Http\Controllers\JenisPemeriksaanController;
use App\Http\Controllers\PemanggilanController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "api" middleware group. Make something great!
|
*/

// Public routes (no authentication required)
// Legacy routes without v1 prefix for backward compatibility
Route::get('/antrian/status', [AntrianController::class, 'status']);
Route::get('/jenis-pemeriksaan', [JenisPemeriksaanController::class, 'index']);

Route::prefix('v1')->group(function () {
    // Get queue status for public display
    Route::get('/antrian/status', [AntrianController::class, 'status']);

    // Get jenis pemeriksaan for registration form
    Route::get('/jenis-pemeriksaan', [JenisPemeriksaanController::class, 'index']);
});

// Protected routes (authentication required)
Route::middleware('auth:sanctum')->prefix('v1')->group(function () {

    // User info
    Route::get('/user', function (Request $request) {
        return $request->user();
    });

    // Antrian routes for all authenticated users
    Route::apiResource('antrian', AntrianController::class)->except(['destroy']);

    // Additional antrian routes
    Route::post('/antrian/{antrian}/cancel', [AntrianController::class, 'cancel'])
        ->name('antrian.cancel');

    Route::post('/antrian/{antrian}/panggil', [AntrianController::class, 'panggil'])
        ->name('antrian.panggil');

    Route::post('/antrian/{antrian}/mulai-layanan', [AntrianController::class, 'mulaiLayanan'])
        ->name('antrian.mulai-layanan');

    Route::post('/antrian/{antrian}/selesai-layanan', [AntrianController::class, 'selesaiLayanan'])
        ->name('antrian.selesai-layanan');

    // Routes for petugas and admin only
    Route::middleware('role:petugas,admin')->group(function () {

        // Pemanggilan routes
        Route::prefix('pemanggilan')->group(function () {
            Route::post('/call-next/{jenisPemeriksaan}', [PemanggilanController::class, 'callNext'])
                ->name('pemanggilan.call-next');

            Route::post('/start-examination/{antrian}', [PemanggilanController::class, 'startExamination'])
                ->name('pemanggilan.start-examination');

            Route::post('/complete-examination/{antrian}', [PemanggilanController::class, 'completeExamination'])
                ->name('pemanggilan.complete-examination');

            Route::get('/queue/{jenisPemeriksaan}', [PemanggilanController::class, 'getQueue'])
                ->name('pemanggilan.queue');
        });

        // Statistics
        Route::get('/statistics/today', [AntrianController::class, 'todayStatistics'])
            ->name('statistics.today');
    });

    // Routes for admin only
    Route::middleware('role:admin')->group(function () {

        // Admin can delete antrian
        Route::delete('/antrian/{antrian}', [AntrianController::class, 'destroy'])
            ->name('antrian.destroy');

        // Jenis Pemeriksaan management
        Route::apiResource('jenis-pemeriksaan', JenisPemeriksaanController::class)
            ->except(['index']); // index is public

        // User management routes would go here
        // Route::apiResource('users', UserController::class);

        // Reports and analytics
        Route::prefix('reports')->group(function () {
            Route::get('/daily/{date?}', [AntrianController::class, 'dailyReport'])
                ->name('reports.daily');

            Route::get('/monthly/{month?}/{year?}', [AntrianController::class, 'monthlyReport'])
                ->name('reports.monthly');

            Route::get('/export/excel/{date?}', [AntrianController::class, 'exportExcel'])
                ->name('reports.export.excel');
        });
    });
});

// WebSocket broadcasting routes (for real-time updates)
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/broadcasting/auth', function (Request $request) {
        return response()->json([
            'auth' => hash_hmac(
                'sha256',
                $request->socket_id . ':' . $request->channel_name,
                config('broadcasting.connections.pusher.secret')
            )
        ]);
    });
});
