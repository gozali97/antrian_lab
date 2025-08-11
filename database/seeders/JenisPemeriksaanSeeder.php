<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class JenisPemeriksaanSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $jenisData = [
            [
                'kode' => 'LAB_DARAH',
                'nama' => 'Pemeriksaan Darah Lengkap',
                'deskripsi' => 'Pemeriksaan darah rutin meliputi Hb, Leukosit, Trombosit',
                'estimasi_waktu' => 15,
                'harga' => 75000,
                'aktif' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'kode' => 'LAB_URINE',
                'nama' => 'Pemeriksaan Urine Lengkap',
                'deskripsi' => 'Pemeriksaan urine rutin dan mikroskopis',
                'estimasi_waktu' => 10,
                'harga' => 50000,
                'aktif' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'kode' => 'LAB_GULA',
                'nama' => 'Pemeriksaan Gula Darah',
                'deskripsi' => 'Pemeriksaan kadar gula darah puasa dan sewaktu',
                'estimasi_waktu' => 5,
                'harga' => 25000,
                'aktif' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'kode' => 'LAB_KOLESTEROL',
                'nama' => 'Pemeriksaan Kolesterol',
                'deskripsi' => 'Pemeriksaan profil lipid lengkap',
                'estimasi_waktu' => 15,
                'harga' => 85000,
                'aktif' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ];

        DB::table('jenis_pemeriksaan')->insert($jenisData);
    }
}
