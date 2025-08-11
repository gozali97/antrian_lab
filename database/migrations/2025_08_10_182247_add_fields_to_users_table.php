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
        Schema::table('users', function (Blueprint $table) {
            $table->enum('role', ['admin', 'petugas', 'pasien'])->default('pasien')->after('email');
            $table->string('no_hp', 15)->nullable()->after('role');
            $table->text('alamat')->nullable()->after('no_hp');
            $table->string('nik', 16)->unique()->nullable()->after('alamat');
            $table->date('tanggal_lahir')->nullable()->after('nik');
            $table->boolean('is_active')->default(true)->after('tanggal_lahir');
            
            // Indexes
            $table->index('role');
            $table->index('nik');
            $table->index('is_active');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropIndex(['role']);
            $table->dropIndex(['nik']);
            $table->dropIndex(['is_active']);
            
            $table->dropColumn([
                'role',
                'no_hp',
                'alamat',
                'nik',
                'tanggal_lahir',
                'is_active'
            ]);
        });
    }
};
