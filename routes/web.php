<?php

use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Broadcast;
use Inertia\Inertia;
use App\Http\Controllers\AntrianController;
use App\Http\Controllers\PemanggilanController;

// Broadcasting routes for WebSocket authentication
Broadcast::routes(['middleware' => ['web', 'auth:sanctum']]);

// Public routes
Route::get('/', function () {
    return Inertia::render('Home');
})->name('home');

Route::get('/daftar', [App\Http\Controllers\AntrianController::class, 'create'])->name('daftar');

// Gunakan controller agar props Inertia berisi data antrian
Route::get('/dashboard', [AntrianController::class, 'status'])->name('dashboard');
Route::get('/antrian', [AntrianController::class, 'status'])->name('antrian.public');

// Pendaftaran antrian (public, via Inertia form)
Route::post('/antrian', [AntrianController::class, 'store'])->name('antrian.store');

// Halaman publik pemanggilan (tanpa data sensitif)
Route::get('/pemanggilan', [PemanggilanController::class, 'index'])->name('pemanggilan.public');

// Admin routes
Route::middleware(['auth', 'verified'])->prefix('admin')->group(function () {
    Route::get('/', function () {
        return Inertia::render('admin/Dashboard');
    })->name('admin.dashboard');
});

// Petugas routes
Route::middleware(['auth', 'verified'])->prefix('petugas')->group(function () {
    Route::get('/', [PemanggilanController::class, 'dashboard'])->name('petugas.dashboard');

    // Render via controller agar props awal tersedia (queues, settings)
    Route::get('/pemanggilan', [PemanggilanController::class, 'index'])->name('petugas.pemanggilan');

    Route::patch('/call-settings', function () {
        // Handle call settings update
        return back();
    })->name('petugas.call-settings');
});

// Antrian management routes
Route::middleware(['auth', 'verified'])->group(function () {
    // Gunakan parameter {antrian} agar Route Model Binding berfungsi
    Route::post('/antrian/{antrian}/panggil', [App\Http\Controllers\AntrianController::class, 'panggil'])->name('antrian.panggil');
    Route::post('/antrian/{antrian}/mulai-layanan', [App\Http\Controllers\AntrianController::class, 'mulaiLayanan'])->name('antrian.mulai-layanan');
    Route::post('/antrian/{antrian}/selesai-layanan', [App\Http\Controllers\AntrianController::class, 'selesaiLayanan'])->name('antrian.selesai-layanan');
    Route::post('/antrian/{antrian}/batal', [App\Http\Controllers\AntrianController::class, 'batal'])->name('antrian.batal');
});

// API-style path masih tersedia tetapi kini juga mengembalikan Inertia (dipanggil via Inertia router)
Route::get('/api/antrian/status', [AntrianController::class, 'status'])->name('api.antrian.status');

// Print route (render via controller agar props lengkap)
Route::get('/cetak/{id}', [AntrianController::class, 'cetak'])->name('cetak');

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
