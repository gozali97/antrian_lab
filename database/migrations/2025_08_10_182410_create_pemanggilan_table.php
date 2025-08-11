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
        Schema::create('pemanggilan', function (Blueprint $table) {
            $table->id();
            $table->foreignId('antrian_id')->constrained('antrian')->comment('ID antrian yang dipanggil');
            $table->foreignId('user_id')->constrained('users')->comment('ID user yang melakukan pemanggilan');
            $table->enum('jenis_panggilan', ['pertama', 'kedua', 'ketiga', 'terakhir'])->comment('Jenis pemanggilan');
            $table->timestamp('waktu_panggil')->useCurrent()->comment('Waktu pemanggilan');
            $table->text('catatan')->nullable()->comment('Catatan pemanggilan');
            $table->boolean('berhasil')->default(false)->comment('Status berhasil dipanggil');
            $table->timestamps();
            
            // Indexes untuk optimasi query
            $table->index('antrian_id');
            $table->index('user_id');
            $table->index('waktu_panggil');
            $table->index(['antrian_id', 'jenis_panggilan']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('pemanggilan');
    }
};
