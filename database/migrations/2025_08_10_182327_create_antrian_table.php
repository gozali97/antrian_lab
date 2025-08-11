<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('antrian', function (Blueprint $table) {
            $table->id();
            $table->string('nomor_antrian', 20)->unique()->comment('Nomor antrian unik');
            $table->string('nik', 16)->comment('NIK pasien');
            $table->string('nama', 100)->comment('Nama lengkap pasien');
            $table->text('alamat')->comment('Alamat lengkap pasien');
            $table->string('no_hp', 15)->comment('Nomor HP pasien');
            $table->date('tanggal_lahir')->comment('Tanggal lahir pasien');
            $table->foreignId('jenis_pemeriksaan_id')->constrained('jenis_pemeriksaan')->comment('ID jenis pemeriksaan');
            $table->enum('status', ['menunggu', 'dipanggil', 'sedang_diperiksa', 'selesai', 'batal'])->default('menunggu')->comment('Status antrian');
            $table->timestamp('waktu_daftar')->useCurrent()->comment('Waktu pendaftaran');
            $table->timestamp('waktu_panggil')->nullable()->comment('Waktu dipanggil');
            $table->timestamp('waktu_selesai')->nullable()->comment('Waktu selesai');
            $table->foreignId('user_id')->nullable()->constrained('users')->comment('ID user yang mendaftar');
            $table->timestamps();
            
            // Indexes untuk optimasi query
            $table->index('nomor_antrian');
            $table->index('nik');
            $table->index('status');
            $table->index('waktu_daftar');
            $table->index(['status', 'waktu_daftar']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('antrian');
    }
};
