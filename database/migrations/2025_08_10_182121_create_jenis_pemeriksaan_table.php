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
        Schema::create('jenis_pemeriksaan', function (Blueprint $table) {
            $table->id();
            $table->string('kode', 20)->unique()->comment('Kode unik jenis pemeriksaan');
            $table->string('nama', 100)->comment('Nama jenis pemeriksaan');
            $table->text('deskripsi')->nullable()->comment('Deskripsi detail pemeriksaan');
            $table->integer('estimasi_waktu')->default(30)->comment('Estimasi waktu dalam menit');
            $table->decimal('harga', 10, 2)->default(0)->comment('Harga pemeriksaan');
            $table->boolean('aktif')->default(true)->comment('Status aktif pemeriksaan');
            $table->timestamps();
            
            // Indexes
            $table->index('kode');
            $table->index('aktif');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('jenis_pemeriksaan');
    }
};
