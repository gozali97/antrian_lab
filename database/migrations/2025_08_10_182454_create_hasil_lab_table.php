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
        Schema::create('hasil_lab', function (Blueprint $table) {
            $table->id();
            $table->foreignId('antrian_id')->constrained('antrian')->comment('ID antrian');
            $table->foreignId('user_id')->constrained('users')->comment('ID user yang menginput hasil');
            $table->json('hasil_pemeriksaan')->comment('Data hasil pemeriksaan dalam format JSON');
            $table->text('catatan_dokter')->nullable()->comment('Catatan dari dokter');
            $table->enum('status', ['draft', 'final', 'terkirim'])->default('draft')->comment('Status hasil lab');
            $table->timestamp('tanggal_hasil')->useCurrent()->comment('Tanggal hasil lab');
            $table->string('file_path')->nullable()->comment('Path file hasil lab (PDF)');
            $table->timestamps();
            
            // Indexes untuk optimasi query
            $table->index('antrian_id');
            $table->index('user_id');
            $table->index('status');
            $table->index('tanggal_hasil');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('hasil_lab');
    }
};
